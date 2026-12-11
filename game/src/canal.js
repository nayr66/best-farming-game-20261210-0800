// Sunpatch Hollow — delta canal irrigation.
// One clear job: where canal water fans out. The gravity sluice
// already carries water straight downhill bench to bench; the
// delta canal branches sideways as it drops, so watering a plot
// also wets the growing plots diagonally below-left and
// below-right on the next terrace.

export function deltaTargets(farm, plot) {
  return farm.plots.filter((p) => p.row === plot.row + 1 &&
    Math.abs(p.col - plot.col) === 1 &&
    p.state === 'growing' && !p.watered);
}
