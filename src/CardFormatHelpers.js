import {capitalize} from './Helpers.js'
import {assert} from './Helpers.js'
import * as Defs from './CardDefinitions.js' 


export function formatTargets(targets) {
  // omit alignment if it is "any"
  const alignmentStr = targets.alignment === Defs.ALIGNMENT.ANY ? "" : targets.alignment;

  let typeStr;
  if(targets.types.length > 1) {
    // if there are multiple types, join them with commas and "or" before the last one
    typeStr = targets.types.slice(0, -1).join(", ") + " or " + targets.types[targets.types.length - 1];
  } else {
    if(targets.types[0] === "any") {
      typeStr = "card";
    }
    typeStr = targets.types[0];
  }

  return `${alignmentStr}${alignmentStr ? " " : ""}${typeStr}`;
}


export function formatCost(cost) {
	switch (cost.kind) {
		case 'payMana':
			return `${cost.amount} Mana`
		case 'payLife':
			return `${cost.amount} Life`
		case 'sacrifice':
			return `Sacrifice ${cost.amount} ${formatTargets(cost.targets)}s`
    case 'free':
      return "Free!"
		default:
			return cost.kind
	}
}


export function formatTrigger(trigger) {
  assert(typeof trigger.kind === "string", `Tried to format trigger with invalid type: ${trigger.kind} (expected string)`);
  // only Greet and Grieve have targets, so don't format targets for other triggers
	return `${capitalize(trigger.kind)}${trigger.targets ? " " + formatTargets(trigger.targets) + "s" : ""}`;
}







export function formatSelection(selection) {
  if(selection.kind === Defs.SELECTION.SELF) {
    return "itself";
  }
  const targetStr = formatTargets(selection.targets);
  switch (selection.kind) {
    case Defs.SELECTION.DIRECT:
      return `target ${targetStr}`;
    case Defs.SELECTION.EACH:
      return `each ${targetStr}`;
    case Defs.SELECTION.RANDOM:
      return `a random ${targetStr}`;
    case Defs.SELECTION.SPLIT:
      return `divided equally among each chosen ${targetStr}`;
    default:
      return `${capitalize(selection.kind)} ${targetStr}`;
  }
}

