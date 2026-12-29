/**
 * Runtime contract tests for the Ad Voca navigation ids and built-in page descriptions.
 *
 * They run against the built package entry (`lib/index.js`) — the artifact consumers actually load —
 * with Node's own type stripping and test runner, so `pnpm test` builds first. The compile-time half of
 * the contract lives in `advocaNavigation.types.ts`.
 */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
    AdvocaDescribablePageIds,
    advocaNavigationDefaultDescriptions,
    AdvocaNavigationDestinationIds,
    advocaNavigationRequiredFeatures,
    AdvocaContextGroupLimit,
    AdvocaWorkspaceContextLimit,
    ProtectedRoutesPaths,
} from '../lib/index.js'

/** The canonical eight destinations, in Menu order, as shipped by version 2.8.1 of the package. */
const CANONICAL_DESTINATION_IDS = [
    'myPlan',
    'candidateProfile',
    'tiltak',
    'documents',
    'qnrCompleted',
    'workspaces',
    'calendar',
    'chat',
]

const MAX_DESCRIPTION_CODE_POINTS = 100

/** The stored-description rule of the shared contract: exactly en/no, trimmed, 1–100 code points. */
function describeViolations(value: unknown): string[] {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return ['not an object']
    const violations: string[] = []
    const keys = Object.keys(value).sort()
    if (keys.join() !== 'en,no') violations.push(`keys are ${keys.join()}, expected exactly en,no`)
    for (const language of ['en', 'no'] as const) {
        const text: unknown = (value as Record<string, unknown>)[language]
        if (typeof text !== 'string') {
            violations.push(`${language} is not a string`)
            continue
        }
        const length = [...text].length
        if (length < 1 || length > MAX_DESCRIPTION_CODE_POINTS) violations.push(`${language} has ${length} code points`)
        if (text !== text.trim()) violations.push(`${language} has leading or trailing whitespace`)
    }
    return violations
}

describe('AdvocaNavigationDestinationIds', () => {
    it('keeps the canonical eight destinations in Menu order', () => {
        assert.deepEqual([...AdvocaNavigationDestinationIds], CANONICAL_DESTINATION_IDS)
    })

    it('resolves every destination to a route and a feature requirement', () => {
        for (const id of AdvocaNavigationDestinationIds) {
            assert.ok(id in ProtectedRoutesPaths, `${id} is not a ProtectedRoutesPaths key`)
            assert.ok(id in advocaNavigationRequiredFeatures, `${id} has no required-features entry`)
        }
    })
})

describe('AdvocaDescribablePageIds', () => {
    it('extends the eight destinations, in order, with links, help and logout', () => {
        assert.deepEqual([...AdvocaDescribablePageIds], [...CANONICAL_DESTINATION_IDS, 'links', 'help', 'logout'])
    })

    it('has no duplicates and excludes the fixed Home and Menu slots', () => {
        assert.equal(new Set(AdvocaDescribablePageIds).size, AdvocaDescribablePageIds.length)
        assert.ok(!(AdvocaDescribablePageIds as readonly string[]).includes('home'))
        assert.ok(!(AdvocaDescribablePageIds as readonly string[]).includes('menu'))
    })

    it('keeps links, help and logout out of the promotable destinations', () => {
        for (const id of ['links', 'help', 'logout']) {
            assert.ok(!(AdvocaNavigationDestinationIds as readonly string[]).includes(id), `${id} became promotable`)
        }
    })
})

describe('AdvocaWorkspaceContextLimit', () => {
    it('is 50 and applies to both context order and context descriptions', () => {
        assert.equal(AdvocaWorkspaceContextLimit, 50)
    })
})

describe('AdvocaContextGroupLimit', () => {
    it('is 50, the storage cap on context group ids in menu_order and descriptions (ASMA-9749)', () => {
        assert.equal(AdvocaContextGroupLimit, 50)
    })
})

describe('advocaNavigationDefaultDescriptions', () => {
    it('has an entry for exactly every describable page', () => {
        assert.deepEqual(Object.keys(advocaNavigationDefaultDescriptions).sort(), [...AdvocaDescribablePageIds].sort())
    })

    for (const id of AdvocaDescribablePageIds) {
        it(`${id}: satisfies the stored-description rule in both languages`, () => {
            assert.deepEqual(describeViolations(advocaNavigationDefaultDescriptions[id]), [])
        })
    }

    it('rejects what the stored-description rule must reject (guards the checker itself)', () => {
        assert.notDeepEqual(describeViolations({ en: 'Only English' }), [])
        assert.notDeepEqual(describeViolations({ en: 'a', no: 'b', sv: 'c' }), [])
        assert.notDeepEqual(describeViolations({ en: 'a', no: '   ' }), [])
        assert.notDeepEqual(describeViolations({ en: 'a', no: ' padded ' }), [])
        assert.notDeepEqual(describeViolations({ en: 'a', no: 'x'.repeat(MAX_DESCRIPTION_CODE_POINTS + 1) }), [])
        assert.deepEqual(describeViolations({ en: 'a', no: 'x'.repeat(MAX_DESCRIPTION_CODE_POINTS) }), [])
        assert.deepEqual(describeViolations({ en: 'a', no: '\u{1F600}'.repeat(MAX_DESCRIPTION_CODE_POINTS) }), [])
        assert.deepEqual(describeViolations({ en: 'line one\nline two', no: 'a' }), [])
    })

    /**
     * Provenance pin: the texts are copied from Ad Voca's `menu_*_subtitle` strings in
     * `asma-app-shell` (`src/modules/asma-app-advoca/src/i18n/{EN,NO}.ts`, master 30b42bb8). Changing
     * one must be a deliberate decision, because customers who never saved a description see this text.
     */
    it('matches the built-in subtitles Ad Voca shows today', () => {
        assert.deepEqual(advocaNavigationDefaultDescriptions, {
            myPlan: { en: 'The modules in your plan', no: 'Modulene i forløpet ditt' },
            candidateProfile: { en: 'About me, contacts, consents', no: 'Om meg, kontakter, samtykker' },
            tiltak: { en: 'Information about your service', no: 'Informasjon om ditt tilbud' },
            documents: { en: 'All files and documents', no: 'Alle filer og dokumenter' },
            qnrCompleted: { en: 'All your submitted forms', no: 'Alle dine innsendte skjemaer' },
            workspaces: { en: 'Specific workspaces and forms', no: 'Spesifikke arbeidsflater og skjemaer' },
            calendar: { en: 'All events in your calendar', no: 'Alle hendelser i kalenderen din' },
            chat: { en: 'Your conversations and messages', no: 'Dine samtaler og meldinger' },
            links: { en: 'Useful and help links', no: 'Nyttige lenker og hjelpelinker' },
            help: { en: 'Guidance and support', no: 'Veiledning og hjelp' },
            logout: { en: 'Leave your account', no: 'Logg ut av kontoen din' },
        })
    })
})
