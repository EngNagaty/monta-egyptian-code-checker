'use strict';
const {createEngine} = require('../engine.js');
const {createHash} = require('node:crypto');
const ruleList = require('../rules.json');

function nonempty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function freeze(value) {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}

// The host supplies actual document identity and read values. This module never opens a model.
function createReviewSession(host, rules = ruleList) {
  const engine = createEngine(rules);
  const previews = new Map();

  function sameRevision(left, right) {
    return left.documentId === right?.documentId && left.revision === right?.revision;
  }

  function preview(plan) {
    const context = host.context();
    if (!nonempty(context?.documentId) || !nonempty(context?.revision)) {
      throw Error('Open a model before previewing a change.');
    }
    if (!Array.isArray(plan?.changes) || plan.changes.length === 0) {
      throw Error('A preview needs at least one change.');
    }
    const keys = new Set();
    for (const change of plan.changes) {
      if (!nonempty(change.uniqueId) || !nonempty(change.parameter) ||
        !['number','string','boolean'].includes(typeof change.before) ||
        typeof change.before !== typeof change.after ||
        (typeof change.before === 'number' && (!Number.isFinite(change.before) || !Number.isFinite(change.after)))) {
        throw Error('A change needs a stable UniqueId, a parameter, and explicit before and after values.');
      }
      const key = JSON.stringify([change.uniqueId,change.parameter]);
      if (keys.has(key)) throw Error('A parameter appears twice in this preview.');
      keys.add(key);
    }
    const replacements = plan.replacements || [];
    for (const replacement of replacements) {
      if (!nonempty(replacement.uniqueId) || !nonempty(replacement.elementId) || !nonempty(replacement.reason)) {
        throw Error('Replacement warnings require the original IDs and a reason.');
      }
    }
    const token = globalThis.crypto.randomUUID();
    const snapshot = freeze(structuredClone({token, context, changes:plan.changes, replacements}));
    previews.set(token, snapshot);
    return snapshot;
  }

  function decline(token) {
    return previews.delete(token);
  }

  function apply(token, approval) {
    const plan = previews.get(token);
    if (!plan || approval?.token !== token || !nonempty(approval?.actor) || approval.confirmed !== true) {
      throw Error('Confirm this exact preview before applying a change.');
    }
    if (!engine.runtimeReadiness().ready) {
      throw Error('The rule catalogue requires engineer approval before applying changes to a real model.');
    }
    if (!sameRevision(plan.context, host.context())) {
      previews.delete(token);
      throw Error('The active model changed. Review a fresh preview.');
    }
    if (plan.replacements.length) {
      throw Error('Recreating elements requires an integrated replacement workflow.');
    }
    for (const change of plan.changes) {
      if (!Object.is(host.readParameter(change.uniqueId,change.parameter),change.before)) {
        previews.delete(token);
        throw Error('An affected value changed. Review a fresh preview.');
      }
    }
    previews.delete(token);
    return host.applyInTransaction(plan.changes,plan.context);
  }

  function inspect(project) {
    return engine.runCheck(project, {illustrative:false});
  }

  return {inspect, preview, decline, apply};
}

function prepareOfficeIndex(catalogue) {
  if (!nonempty(catalogue?.officeId) || !nonempty(catalogue?.version) || !Array.isArray(catalogue?.types) || !catalogue.types.length) {
    throw Error('Add an office, an index version and the extracted types.');
  }
  const ids = new Set();
  for (const type of catalogue.types) {
    if (!nonempty(type.uniqueId) || !nonempty(type.category) || !nonempty(type.name) || !nonempty(type.sourceRef) || ids.has(type.uniqueId)) {
      throw Error('Every index entry needs a distinct UniqueId, type name, category and source.');
    }
    ids.add(type.uniqueId);
  }
  const snapshot = structuredClone({officeId:catalogue.officeId,version:catalogue.version,types:catalogue.types});
  const digest = createHash('sha256').update(JSON.stringify(snapshot)).digest('hex');
  return freeze({...snapshot,digest});
}

function approveOfficeIndex(draft, approval) {
  const index = prepareOfficeIndex(draft);
  if (approval?.confirmed !== true || approval.digest !== index.digest || !nonempty(approval.actor)) {
    throw Error('Approve the exact index revision before use.');
  }
  return freeze({index,approvedBy:approval.actor.trim()});
}

module.exports = {createReviewSession, prepareOfficeIndex, approveOfficeIndex};
