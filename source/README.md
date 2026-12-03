# فاحص الكود المصري v0.1

[النسخة التوضيحية على GitHub Pages](https://engnagaty.github.io/monta-egyptian-code-checker/)

ملف `index.html` في جذر الريبو هو النسخة المنشورة. هذا المجلد يحتوي على الواجهة والمحرك وبيانات القواعد وعينات الاختبار. بيانات العينات اصطناعية، والنتائج للمراجعة التوضيحية. قواعد الحريق معلّقة لحين إعادة التحقق، وفحص المشروعات المستوردة يتطلب اعتماد القواعد هندسيًا.

## البناء والتحقق

نفّذ الأوامر التالية من مجلد `source` باستخدام Node.js 24. بناء التطبيق واختبارات المحرك يعملان دون حزم npm إضافية.

```sh
node scripts/verify.cjs
node scripts/bundle.cjs
```

الأمر الأول يتحقق من القواعد، ويشغّل الاختبارات، ويقيس نتائج العينة المزروعة، ويبني التطبيق في `dist/`. الأمر الثاني يجمع التطبيق في `dist/standalone.html` مع تضمين JavaScript وCSS وبيانات العينات. افتح `dist/index.html` أو `dist/standalone.html` للتجربة المحلية.

لتشغيل اختبارات المتصفح باستخدام Python وPlaywright وChromium:

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/project_browser.py --stage final --html dist/index.html
```

تتضمن الاختبارات تقرير العينة ذات الـ19 مخالفة، والإعفاء عند عمق بدروم 2 م، وعدم الإعفاء عند عمق 9 م، والمعاينة والتراجع، وتنزيل التقرير والتدقيق، والواجهة العربية والإنجليزية على الموبايل.
