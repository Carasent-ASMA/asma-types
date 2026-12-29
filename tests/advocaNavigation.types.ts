/**
 * Compile-time contract tests for `AdvocaTabBarMetadata` version 1 and its page-description types.
 *
 * Nothing here runs: `pnpm test:types` fails when a declared type stops matching the contract. Every
 * `@ts-expect-error` below is itself an assertion — it fails the check when the line stops being an
 * error, so a loosened type cannot pass unnoticed.
 */
import type {
    AdvocaContextGroupId,
    AdvocaDescribablePageId,
    AdvocaMenuEntryId,
    AdvocaNavigationDescriptions,
    AdvocaNavigationDestinationId,
    AdvocaPageDescription,
    AdvocaPageDescriptions,
    AdvocaTabBarMetadata,
    AdvocaWorkspaceContextDescriptions,
    advocaNavigationDefaultDescriptions,
} from '../src/index.js'
import { AdvocaContextGroupLimit, AdvocaWorkspaceContextLimit } from '../src/index.js'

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
    Expect<Equal<AdvocaTabBarMetadata['menuOrder'], readonly AdvocaMenuEntryId[] | undefined>>,
    Expect<Equal<AdvocaTabBarMetadata['descriptions'], AdvocaNavigationDescriptions | undefined>>,
    // ASMA-9749: menuOrder and descriptions also name extra context groups by their uuid (as stored since ASMA-9869).
    Expect<Equal<AdvocaMenuEntryId, AdvocaNavigationDestinationId | AdvocaContextGroupId>>,
    Expect<Equal<AdvocaContextGroupId, `${string}-${string}-${string}-${string}-${string}`>>,
    Expect<Equal<(typeof AdvocaContextGroupLimit), 50>>,
    Expect<Equal<AdvocaNavigationDescriptions[AdvocaContextGroupId], AdvocaPageDescription | null | undefined>>,
    Expect<Equal<AdvocaNavigationDescriptions['chat'], AdvocaPageDescription | null | undefined>>,
    // Destinations stay pages only: a context group is never a tab.
    Expect<Equal<Extract<AdvocaTabBarMetadata['destinationIds'], readonly AdvocaContextGroupId[]>, never>>,
    // Workspace context order and descriptions are optional as well.
    Expect<Equal<AdvocaTabBarMetadata['contextOrder'], readonly string[] | undefined>>,
    Expect<Equal<AdvocaTabBarMetadata['contextDescriptions'], AdvocaWorkspaceContextDescriptions | undefined>>,
    Expect<Equal<AdvocaWorkspaceContextDescriptions, Readonly<Record<string, AdvocaPageDescription | null>>>>,
    Expect<Equal<(typeof AdvocaWorkspaceContextLimit), 50>>,
    Expect<Equal<null extends AdvocaWorkspaceContextDescriptions[string] ? true : false, true>>,
    Expect<Equal<AdvocaPageDescription extends AdvocaWorkspaceContextDescriptions[string] ? true : false, true>>,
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

/** Extra context groups in the Menu order and descriptions, next to pages (ASMA-9869 storage, ASMA-9749 contract). */
export const contextGroupsInMenu = {
    version: 1,
    destinationIds: ['chat'],
    menuOrder: ['chat', '0000000a-0000-4000-8000-000000000001', 'workspaces'],
    descriptions: {
        chat: { en: 'Own text', no: 'Egen tekst' },
        '0000000a-0000-4000-8000-000000000001': { en: 'Group', no: 'Gruppe' },
        '0000000a-0000-4000-8000-000000000002': null,
    },
} satisfies AdvocaTabBarMetadata

export const groupInDestinations: AdvocaTabBarMetadata = {
    version: 1,
    // @ts-expect-error a context group is a Menu row, never a TabBar destination
    destinationIds: ['0000000a-0000-4000-8000-000000000001'],
}

export const unknownWordInMenuOrder: AdvocaTabBarMetadata = {
    version: 1,
    destinationIds: null,
    // @ts-expect-error a bare word is neither a page nor a context group id
    menuOrder: ['settings'],
}

export const unknownWordInDescriptions: AdvocaTabBarMetadata = {
    version: 1,
    destinationIds: null,
    descriptions: {
        // @ts-expect-error a bare word is neither a describable page nor a context group id
        settings: { en: 'Own text', no: 'Egen tekst' },
    },
}

export const malformedGroupDescription: AdvocaTabBarMetadata = {
    version: 1,
    destinationIds: null,
    descriptions: {
        // @ts-expect-error a group description needs both en and no
        '0000000a-0000-4000-8000-000000000001': { en: 'Only English' },
    },
}

/** Workspace context order and descriptions, every state, an empty object and an empty order. */
export const fullyConfiguredContexts = {
    version: 1,
    destinationIds: ['workspaces'],
    contextOrder: ['11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222'],
    contextDescriptions: {
        '11111111-1111-1111-1111-111111111111': null,
        '22222222-2222-2222-2222-222222222222': { en: 'Own text', no: 'Egen tekst' },
    },
} satisfies AdvocaTabBarMetadata
export const emptyContextDescriptions = {
    version: 1,
    destinationIds: null,
    contextDescriptions: {},
} satisfies AdvocaTabBarMetadata
export const emptyContextOrder = { version: 1, destinationIds: null, contextOrder: [] } satisfies AdvocaTabBarMetadata

export const nullContextOrder: AdvocaTabBarMetadata = {
    version: 1,
    destinationIds: null,
    // @ts-expect-error SQL NULL omits the property; it is never delivered as null
    contextOrder: null,
}

export const nullContextDescriptions: AdvocaTabBarMetadata = {
    version: 1,
    destinationIds: null,
    // @ts-expect-error SQL NULL omits the property; it is never delivered as null
    contextDescriptions: null,
}

export const malformedContextDescription: AdvocaTabBarMetadata = {
    version: 1,
    destinationIds: null,
    contextDescriptions: {
        // @ts-expect-error a description needs both en and no
        '11111111-1111-1111-1111-111111111111': { en: 'Only English' },
    },
}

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
