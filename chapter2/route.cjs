'use strict'

// Inject Chapter I's predictor so the prototype never loads a game or a save.
function createPlanner(predictBuild) {
  return function planJourney(state) {
    if (state?.era !== 'home' || state.evidence !== true || state.witnessed !== true ||
        state.outcome !== 'saved' || !Number.isSafeInteger(state.cycle) || state.cycle < 0 ||
        !Array.isArray(state.records)) return null

    const record = state.records.at(-1)
    const incident = state.incident
    if (record?.witnessed !== true || record.cycle !== state.cycle || !incident ||
        ('cycle' in Object(incident) && incident.cycle !== state.cycle)) return null

    const parts = [state.massRadius, state.springSeat, state.coolingPath]
    if (!parts.every(v => Number.isInteger(v) && v >= 0 && v <= 2)) return null
    const model = predictBuild(...parts)
    if (model.outcome !== 'saved') return null
    for (const build of [incident, record]) {
      if (build.outcome !== 'saved' || !Array.isArray(build.parts) ||
          build.parts.length !== 3 || !parts.every((v,i) => v === build.parts[i])) return null
      for (const key of ['shock','heat','drift']) {
        const value = build[key]
        // Absolute tolerance for unit-scale floating point variation across engines.
        if (!Number.isFinite(value) || value <= 0 || !Number.isFinite(model[key]) ||
            Math.abs(value - model[key]) > 1e-9) return null
      }
    }
    const {shock, heat, drift} = record
    const routeId = heat >= .95 ? 'WH' : shock / drift >= .95 ? 'SH' : 'FL'
    return {routeId, routeVersion:1, sourceCycle:state.cycle, sourceBuild:{parts, shock, heat, drift}}
  }
}
module.exports = {createPlanner}
