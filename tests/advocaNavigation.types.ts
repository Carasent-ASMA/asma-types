/**
 * Compile-time contract tests for `AdvocaTabBarMetadata` version 1 and its page-description types.
 *
 * Nothing here runs: `pnpm test:types` fails when a declared type stops matching the contract. Every
 * `@ts-expect-error` below is itself an assertion — it fails the check when the line stops being an
 * error, so a loosened type cannot pass unnoticed.
 */
import type {
    AdvocaDescribablePageId,
    AdvocaNavigationDestinationId,
    AdvocaPageDescription,
    AdvocaPageDescriptions,
    AdvocaTabBarMetadata,
    advocaNavigationDefaultDescriptions,
} from '../src/index.js'

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false
type Expect<T extends true> = T

export type TypeContract = [
    // The describable ids are the eight destinations plus links, help and logout — nothing else.
    Expect<Equal<AdvocaDescribablePageId, AdvocaNavigationDestinationId | 'links' | 'help' | 'logout'>>,
    Expect<Equal<Extract<AdvocaDescribablePageId, 'home' | 'menu'>, never>>,
    // The three fixed Menu rows are not promotable destinations.
    Expect<Equal<Extract<AdvocaNavigationDestinationId, 'links' | 'help' | 'logout'>, never>>,
    // The built-in defaults cover every describable id, with both languages.
    Expect<Equal<keyof typeof advocaNavigationDefaultDescriptions, AdvocaDescribablePageId>>,
    Expect<
        Equal<(typeof advocaNavigationDefaultDescriptions)[AdvocaDescribablePageId], Readonly<AdvocaPageDescription>>
    >,
    Expect<Equal<keyof AdvocaPageDescription, 'en' | 'no'>>,
    // Version stays 1 and the legacy field keeps its exact type.
    Expect<Equal<AdvocaTabBarMetadata['version'], 1>>,
    Expect<Equal<AdvocaTabBarMetadata['destinationIds'], readonly AdvocaNavigationDestinationId[] | null>>,
    // The additions are optional, and absence (never `null`) is how "nothing saved" is expressed.
    Expect<Equal<AdvocaTabBarMetadata['menuOrder'], readonly AdvocaNavigationDestinationId[] | undefined>>,
    Expect<Equal<AdvocaTabBarMetadata['descriptions'], AdvocaPageDescriptions | undefined>>,
    // A description entry is `{ en, no }` or an intentional `null`; the map holds only describable ids.
    Expect<Equal<NonNullable<AdvocaPageDescriptions[AdvocaDescribablePageId]>, AdvocaPageDescription>>,
    Expect<Equal<null extends AdvocaPageDescriptions[AdvocaDescribablePageId] ? true : false, true>>,
    Expect<Equal<keyof AdvocaPageDescriptions, AdvocaDescribablePageId>>,
]

/** Payloads issued before the additions existed stay valid. */
export const legacyNoRow = { version: 1, destinationIds: null } satisfies AdvocaTabBarMetadata
export const legacyConfigured = { version: 1, destinationIds: ['chat', 'myPlan'] } satisfies AdvocaTabBarMetadata
export const legacyEmptyTabs = { version: 1, destinationIds: [] } satisfies AdvocaTabBarMetadata

/** Every new field, every description state, an empty object and an empty order. */
export const fullyConfigured = {
    version: 1,
    destinationIds: ['chat'],
    menuOrder: ['workspaces', 'chat', 'myPlan'],
    descriptions: {
        calendar: null,
        help: { en: 'Own text', no: 'Egen tekst' },
        logout: { en: 'Own text', no: 'Egen tekst' },
    },
} satisfies AdvocaTabBarMetadata
export const emptyDescriptions = { version: 1, destinationIds: null, descriptions: {} } satisfies AdvocaTabBarMetadata
export const emptyMenuOrder = { version: 1, destinationIds: null, menuOrder: [] } satisfies AdvocaTabBarMetadata

export const versionTwo: AdvocaTabBarMetadata = {
    // @ts-expect-error the contract version stays 1
    version: 2,
    destinationIds: null,
}

export const homeInMenuOrder: AdvocaTabBarMetadata = {
    version: 1,
    destinationIds: null,
    // @ts-expect-error home is a fixed TabBar slot, not a Menu-order destination
    menuOrder: ['home'],
}

export const linksInMenuOrder: AdvocaTabBarMetadata = {
    version: 1,
    destinationIds: null,
    // @ts-expect-error links is describable but not a promotable destination
    menuOrder: ['links'],
}

export const nullMenuOrder: AdvocaTabBarMetadata = {
    version: 1,
    destinationIds: null,
    // @ts-expect-error SQL NULL omits the property; it is never delivered as null
    menuOrder: null,
}

export const nullDescriptions: AdvocaTabBarMetadata = {
    version: 1,
    destinationIds: null,
    // @ts-expect-error SQL NULL omits the property; it is never delivered as null
    descriptions: null,
}

export const homeDescription: AdvocaTabBarMetadata = {
    version: 1,
    destinationIds: null,
    descriptions: {
        // @ts-expect-error home is not a describable page
        home: { en: 'Own text', no: 'Egen tekst' },
    },
}

export const oneLanguageOnly: AdvocaTabBarMetadata = {
    version: 1,
    destinationIds: null,
    descriptions: {
        // @ts-expect-error a description needs both en and no
        chat: { en: 'Only English' },
    },
}

export const thirdLanguage: AdvocaTabBarMetadata = {
    version: 1,
    destinationIds: null,
    descriptions: {
        // @ts-expect-error exactly en and no, no further languages
        chat: { en: 'Own text', no: 'Egen tekst', sv: 'Egen text' },
    },
}
