"""Real browser checks for the modular app. External networking is blocked."""
import argparse
import json
import time
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--stage', default='T08')
parser.add_argument('--html', default='index.html')
args = parser.parse_args()
output = Path('artifacts/app').resolve()
output.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    executable = Path(p.chromium.executable_path)
    if not executable.exists():
        executable = Path(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
    browser = p.chromium.launch(executable_path=str(executable), headless=True)
    try:
        page = browser.new_page(viewport={'width': 1440, 'height': 1000}, accept_downloads=True)
        errors = []
        requests = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        def deny(route):
            requests.append(route.request.url)
            route.abort()
        page.route('http://**/*', deny)
        page.route('https://**/*', deny)
        page.goto(Path(args.html).resolve().as_uri(), wait_until='networkidle')
        page.locator('#preset-bad').click(timeout=5000)
        page.locator('.violation').first.wait_for(state='visible', timeout=5000)
        assert page.locator('.violation').count() == 19
        assert 'لا شهادة امتثال' in page.locator('#report').inner_text()
        with page.expect_download() as download_info:
            page.locator('#download-report').click()
        download = download_info.value
        report_file = output / download.suggested_filename
        download.save_as(str(report_file))
        report_text = report_file.read_text(encoding='utf-8')
        assert report_text.count('\n## EG-') == 19
        assert 'لا شهادة امتثال' in report_text
        assert not errors, errors
        assert not requests, requests
        if args.stage != 'T08':
            before = json.loads(page.locator('#project-json').input_value())
            page.locator('[data-fix="EG-05|door-a|width"]').click()
            assert page.locator('#preview-dialog').is_visible()
            assert json.loads(page.locator('#project-json').input_value()) == before
            page.locator('#approve').click()
            assert page.locator('#preview-error').inner_text()
            assert json.loads(page.locator('#project-json').input_value()) == before
            page.locator('#actor').fill('Illustrative operator')
            assert page.locator('#actor').input_value() == 'Illustrative operator', 'Operator must be editable inside the modal'
            page.locator('#approve').click()
            after = json.loads(page.locator('#project-json').input_value())
            expected = json.loads(json.dumps(before))
            expected['doors'][0]['clear_width_m'] = 0.80
            assert after == expected, json.dumps({'actor': page.locator('#actor').input_value(), 'preview_error': page.locator('#preview-error').inner_text(), 'modal_open': page.locator('#preview-dialog').is_visible(), 'actual_door_width': after['doors'][0]['clear_width_m']}, ensure_ascii=True)
            assert page.locator('.violation').count() == 18
            assert 'تغيير معتمد' in page.locator('#audit-events').inner_text()
            page.locator('#undo').click()
            assert json.loads(page.locator('#project-json').input_value()) == before
            page.locator('[data-fix="EG-04|handrail|handrail_m"]').click()
            assert page.locator('#id-loss-warning').is_visible()
            page.locator('#decline').click()
            assert json.loads(page.locator('#project-json').input_value()) == before
        sample_timings = {}
        if args.stage in ['T11', 'T12', 'T13', 'final']:
            assert page.locator('#rules-catalogue .rule').count() == 20
            for key, expected_count in [('ok', 0), ('deep-basement', 0), ('tower', 0), ('bad', 19)]:
                started = time.perf_counter()
                page.locator('#preset-' + key).click()
                page.locator('#gate').wait_for(state='visible', timeout=5000)
                elapsed = round((time.perf_counter() - started) * 1000, 1)
                assert elapsed < 5000
                assert page.locator('.violation').count() == expected_count
                if key == 'ok':
                    assert 'معفى' in page.locator('#gate').inner_text()
                    for value in ['12', '350', '2']:
                        assert value in page.locator('#gate').inner_text()
                    assert page.locator('#fire-skip').is_visible()
                if key == 'deep-basement':
                    assert 'غير معفى' in page.locator('#gate h3').inner_text()
                    assert [value.strip() for value in page.locator('#gate .mono').all_inner_texts()] == ['12 m', '350 m²', '9 m']
                    assert not page.locator('#fire-skip').is_visible()
                sample_timings[key] = elapsed
        page.screenshot(path=str(output / 'report-ar.png'), full_page=True)
        if args.stage in ['T12', 'T13', 'final']:
            with page.expect_download() as audit_info:
                page.locator('#download-audit').click()
            audit_path = output / 'audit.json'
            audit_info.value.save_as(str(audit_path))
            audit_records = json.loads(audit_path.read_text(encoding='utf-8'))
            assert len(audit_records) >= 5
            assert all('hash' in entry and 'previous_hash' in entry for entry in audit_records)
            assert all(len(entry['event']['model_digest']) == 64 for entry in audit_records)
            assert all(len(entry['event']['rule_versions']) == 20 for entry in audit_records)
            assert any(entry['event']['type'] == 'fix_approved' for entry in audit_records)
        if args.stage in ['T13', 'final']:
            page.locator('#language').click()
            assert page.locator('html').get_attribute('lang') == 'en'
            assert page.locator('html').get_attribute('dir') == 'ltr'
            body_text = page.locator('body').inner_text().replace('العربية', '')
            assert not re.search(r'[\u0621-\u064a]', body_text), 'Untranslated Arabic prose in English interface'
            with page.expect_download() as english_info:
                page.locator('#download-report').click()
            english_path = output / 'report-en.md'
            english_info.value.save_as(str(english_path))
            english = english_path.read_text(encoding='utf-8')
            assert 'not a compliance certificate' in english
            assert not re.search(r'[\u0621-\u064a]', english)
            page.screenshot(path=str(output / 'desktop-en.png'), full_page=False)
            for width in [320, 390, 768]:
                page.set_viewport_size({'width': width, 'height': 844})
                for language in ['en', 'ar']:
                    if page.locator('html').get_attribute('lang') != language:
                        page.locator('#language').click()
                    page.locator('#preset-bad').click()
                    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), f'Horizontal overflow: {width}/{language}'
                    clipped = page.locator('button').evaluate_all('(buttons) => buttons.filter(b => b.clientWidth > 0 && b.scrollWidth > b.clientWidth + 1).map(b => b.id)')
                    assert not clipped, clipped
                    if width == 390:
                        page.screenshot(path=str(output / ('mobile-' + language + '.png')), full_page=False)
            page.set_viewport_size({'width': 1440, 'height': 1000})
            page.locator('#preset-bad').click()
            page.evaluate('window.scrollTo(0, 0)')
            page.screenshot(path=str(output / 'desktop-ar.png'), full_page=False)
            page.locator('.editor-panel summary').click()
            # A synthetic-looking flag inside an imported file must not authorize simulation.
            page.locator('#run-import').click()
            assert 'الفحص محجوب' in page.locator('#report').inner_text()
            page.locator('#project-json').fill('{invalid')
            page.locator('#run-import').click()
            assert page.locator('#error').inner_text()
            page.locator('#language').click()
            assert 'Cannot read' in page.locator('#error').inner_text()
            page.locator('#preset-bad').click()
            assert not errors, errors
            assert not requests, requests
            with page.expect_download():
                page.locator('#download-audit').click()
            # Corrupting stored history must block new checks instead of discarding evidence.
            page.evaluate("""() => {
                const entries = JSON.parse(localStorage.getItem('egyptian-code-audit-v1'));
                entries[0].event.actor = 'tampered';
                localStorage.setItem('egyptian-code-audit-v1', JSON.stringify(entries));
            }""")
            page.reload(wait_until='networkidle')
            page.locator('#audit-error').wait_for(state='visible')
            assert page.locator('#preset-bad').is_disabled()
            assert not errors, errors
        result = {'stage': args.stage, 'passed': True, 'violations': 19,
                  'downloaded_findings': report_text.count('\n## EG-'), 'page_errors': errors,
                  'external_requests': requests, 'sample_timings_ms': sample_timings}
        (output / (args.stage + '.json')).write_text(json.dumps(result, indent=2), encoding='utf-8')
        print(json.dumps(result))
    finally:
        browser.close()
