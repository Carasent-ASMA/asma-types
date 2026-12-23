/**
 * Ad Voca navigation destination contract — the single source of truth for the mobile TabBar.
 *
 * @remarks
 * The destination ids mirror the static rows of Ad Voca's `advoca_MenuRedesign` side menu, in menu
 * order. Every id is also a key of `ProtectedRoutesPaths`, so a consumer resolves an id to its route
 * without a second lookup table.
 *
 * Two TabBar slots are fixed and are therefore deliberately absent from the tuple: `home` is always
 * the first slot and `menu` is always the last. `workspaces` promotes the platform-default
 * `WORKSPACES` context group (route `qnr-module/workspaces`); extra tenant-forked context groups
 * remain non-promotable and stay reachable from the routed Menu page.
 *
 * Consumers:
 * - Ad Voca derives its TabBar candidate list from this tuple;
 * - Directory generates the `advoca_tabbar_config.destination_ids` allow-list from it and offers the
 *   same set as choices in the navigation settings widget.
 *
 * @example
 * ```ts
 * import { AdvocaNavigationDestinationIds, type AdvocaTabBarMetadata } from 'asma-types'
 * ```
 *
 * @see ProtectedRoutesPaths
 */

/**
 * Promotable Ad Voca TabBar destinations, ordered exactly as the `advoca_MenuRedesign` side menu
 * renders them.
 *
 * @remarks
 * The order is part of the contract: it is the tie-break for computed promotion and the order in
 * which the Directory settings widget lists the available choices.
 */
export const AdvocaNavigationDestinationIds = [
    'myPlan',
    'candidateProfile',
    'tiltak',
    'documents',
    'qnrCompleted',
    'workspaces',
    'calendar',
    'chat',
] as const

/** A single promotable Ad Voca TabBar destination. */
export type AdvocaNavigationDestinationId = (typeof AdvocaNavigationDestinationIds)[number]

/**
 * The feature flags a customer must have enabled for each destination to exist in Ad Voca's menu.
 *
 * @remarks
 * This is the FEATURE-FLAG component of eligibility only, shared so the Directory settings widget
 * offers exactly the destinations the customer's recipients can see. Structural checks (Fretex
 * exclusion, journal-user relation, per-recipient feature overrides) stay consumer-side in Ad Voca —
 * they are per user, not per customer. The names are `feature_names_enum` values; asma-types has no
 * generated Hasura enum, so they are typed as strings and each consumer narrows against its own
 * generated enum (Ad Voca pins parity in its candidate tests).
 */
export const advocaNavigationRequiredFeatures: Record<AdvocaNavigationDestinationId, readonly string[]> = {
    calendar: ['calendar'],
    candidateProfile: ['directory_AdvocaCandidatProfile'],
    chat: ['chat_ShowChat', 'chat_asyncChat'],
    documents: ['artifact_ShowDocuments'],
    myPlan: ['shell_EnableEditorPathways', 'advoca_ShowMyPlan'],
    qnrCompleted: [],
    tiltak: ['directory_AdvocaInvormationOnTiltak'],
    workspaces: ['sideMenu_AdvocaMirrorWorkSpaces'],
}

/**
 * Ad Voca pages that can carry an admin-editable description: the eight promotable destinations of
 * {@link AdvocaNavigationDestinationIds} followed by the three fixed Menu rows `links`, `help` and
 * `logout`.
 *
 * @remarks
 * `home` and `menu` are deliberately absent: they are not configurable description targets.
 * `links`, `help` and `logout` are not promotable TabBar destinations, so they never occur in
 * `destinationIds` or `menuOrder`, and (unlike the promotable eight) `links` is not a key of
 * `ProtectedRoutesPaths` — its route is `shortcuts`.
 *
 * These ids are the only keys `AdvocaTabBarMetadata.descriptions` may carry, and the keys of
 * {@link advocaNavigationDefaultDescriptions}.
 *
 * @see asma-modules/_docs/frontend/plans/2026-12-22-13-30-plan-asma-8779-advoca-tabbar-admin-configuration.md:56 — shared contract, ASMA-8779 plan v1.3 §1
 */
export const AdvocaDescribablePageIds = [...AdvocaNavigationDestinationIds, 'links', 'help', 'logout'] as const

/** A single Ad Voca page that can carry a description. */
export type AdvocaDescribablePageId = (typeof AdvocaDescribablePageIds)[number]

/**
 * A page description in both supported languages: `en` is English and `no` is Norwegian, the key
 * the rest of ASMA uses for Norwegian.
 *
 * @remarks
 * A stored description has exactly the `en` and `no` keys, each a non-empty string without leading
 * or trailing whitespace of 1–100 Unicode code points. Internal newlines are allowed; text that is
 * only whitespace is not.
 */
export type AdvocaPageDescription = {
    en: string
    no: string
}

/**
 * The saved page descriptions of a customer. Each page has one of three states:
 *
 * - key absent: no admin decision, so the consumer shows the built-in text from
 *   {@link advocaNavigationDefaultDescriptions};
 * - `null`: the admin intentionally removed the description, so no description line is shown;
 * - `{ en, no }`: the admin's own text.
 *
 * @remarks
 * `null` and an absent key are different states and must never be conflated: dropping a `null`
 * brings the built-in text back. An empty object is a meaningful value (every page is on its
 * built-in text) and is not the same as no saved descriptions at all.
 */
export type AdvocaPageDescriptions = Readonly<Partial<Record<AdvocaDescribablePageId, AdvocaPageDescription | null>>>

/**
 * The built-in page descriptions Ad Voca shows when a customer has made no decision for a page.
 *
 * @remarks
 * Copied verbatim from the `menu_*_subtitle` strings of Ad Voca's EN and NO i18n files in
 * `asma-app-shell` (`src/modules/asma-app-advoca/src/i18n/{EN,NO}.ts`), revision `30b42bb8` of
 * `master`; the subtitle block is byte-identical at `529fd646`. The id-to-key mapping is:
 *
 * | id | i18n key |
 * |---|---|
 * | `myPlan` | `menu_my_plan_subtitle` |
 * | `candidateProfile` | `menu_profile_subtitle` |
 * | `tiltak` | `menu_tiltak_subtitle` |
 * | `documents` | `menu_documents_subtitle` |
 * | `qnrCompleted` | `menu_submissions_subtitle` |
 * | `workspaces` | `menu_workspaces_subtitle` |
 * | `calendar` | `menu_calendar_subtitle` |
 * | `chat` | `menu_chat_subtitle` |
 * | `links` | `menu_links_subtitle` |
 * | `help` | `menu_help_subtitle` |
 * | `logout` | `menu_logout_subtitle` |
 *
 * `home` and the Change user row keep their own consumer-side strings: they are not describable.
 */
export const advocaNavigationDefaultDescriptions: Readonly<
    Record<AdvocaDescribablePageId, Readonly<AdvocaPageDescription>>
> = {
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
}

/**
 * The maximum number of workspace contexts a customer may order or describe in
 * {@link AdvocaTabBarMetadata}.
 *
 * @remarks
 * Workspace contexts are artifact `contexts.id` UUIDs of the `WORKSPACES` context group. The limit
 * applies to both `contextOrder` and the key count of `contextDescriptions`.
 */
export const AdvocaWorkspaceContextLimit = 50

/**
 * The saved descriptions of a customer's workspace contexts, keyed by lowercase artifact
 * `contexts.id` UUID. Each context has one of three states:
 *
 * - key absent: the consumer shows the built-in text from the workspace template;
 * - `null`: the admin intentionally removed the description, so no description line is shown;
 * - `{ en, no }`: the admin's own text, following the same stored-description rule as
 *   {@link AdvocaPageDescription}.
 *
 * @remarks
 * `null` and an absent key are different states and must never be conflated. Keys are lowercase
 * UUIDs and there are at most {@link AdvocaWorkspaceContextLimit} of them. An empty object is a
 * meaningful value (every context is on its template text) and is not the same as no saved
 * descriptions at all.
 */
export type AdvocaWorkspaceContextDescriptions = Readonly<Record<string, AdvocaPageDescription | null>>

/**
 * Per-customer TabBar configuration, delivered additively on the authenticated token metadata.
 *
 * @property version - Schema version. Consumers fail closed to legacy navigation on any other value.
 * @property destinationIds - The configured middle destinations in the configured order, or `null`
 * when the customer has no configuration row and the client computes promotion itself. An empty
 * array is an explicit choice of Home and Menu only.
 * @property menuOrder - The saved order of the promotable destinations on the Menu page. Absent when
 * the customer has no saved Menu order, in which case the consumer keeps its built-in order. An
 * empty array is a valid saved value. It carries no duplicates and need not be consistent with
 * `destinationIds`: both are written independently.
 * @property descriptions - The saved page descriptions, see {@link AdvocaPageDescriptions}. Absent
 * when the customer has saved none, in which case every page keeps its built-in text.
 * @property contextOrder - The saved order of the customer's workspace contexts, as lowercase
 * artifact `contexts.id` UUIDs. It carries no duplicates and at most
 * {@link AdvocaWorkspaceContextLimit} entries. Absent when the customer has no saved context order,
 * in which case the consumer keeps its built-in order. An empty array is a valid saved value. Ids
 * unknown to the client are ignored.
 * @property contextDescriptions - The saved workspace-context descriptions, see
 * {@link AdvocaWorkspaceContextDescriptions}. Keys are lowercase UUIDs and there are at most
 * {@link AdvocaWorkspaceContextLimit} of them. Absent when the customer has saved none, in which
 * case every context keeps its workspace template text.
 *
 * @remarks
 * `menuOrder`, `descriptions`, `contextOrder` and `contextDescriptions` are optional so a payload
 * without them, as issued before they existed or for a customer who never saved them, remains a
 * valid `version: 1` value.
 */
export type AdvocaTabBarMetadata = {
    version: 1
    destinationIds: readonly AdvocaNavigationDestinationId[] | null
    menuOrder?: readonly AdvocaNavigationDestinationId[]
    descriptions?: AdvocaPageDescriptions
    contextOrder?: readonly string[]
    contextDescriptions?: AdvocaWorkspaceContextDescriptions
}
