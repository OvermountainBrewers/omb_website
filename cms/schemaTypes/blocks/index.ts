import {beerFlightType} from './beerFlight'
import {brewReadingsType} from './brewReadings'
import {brewStepsType} from './brewSteps'

/**
 * Rich blocks an editor can drop into a post's content.
 * Adding a block: one schema file here, one line in this list, and a matching
 * component in the site's `components/blocks` registry.
 */
export const storyBlockTypes = [beerFlightType, brewStepsType, brewReadingsType]
