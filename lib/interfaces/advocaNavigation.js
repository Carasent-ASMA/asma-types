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
 * remain non-promotable TabBar destinations. They are Menu page rows, so `menuOrder` and
 * `descriptions` may also name them by {@link AdvocaContextGroupId}.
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
];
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
export const advocaNavigationRequiredFeatures = {
    calendar: ['calendar'],
    candidateProfile: ['directory_AdvocaCandidatProfile'],
    chat: ['chat_ShowChat', 'chat_asyncChat'],
    documents: ['artifact_ShowDocuments'],
    myPlan: ['shell_EnableEditorPathways', 'advoca_ShowMyPlan'],
    qnrCompleted: [],
    tiltak: ['directory_AdvocaInvormationOnTiltak'],
    workspaces: ['sideMenu_AdvocaMirrorWorkSpaces'],
};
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
 * These ids are the page keys `AdvocaTabBarMetadata.descriptions` may carry, and the keys of
 * {@link advocaNavigationDefaultDescriptions}. Its other keys are context group ids, see
 * {@link AdvocaNavigationDescriptions}.
 *
 * @see asma-modules/_docs/frontend/plans/2026-12-22-13-30-plan-asma-8779-advoca-tabbar-admin-configuration.md:56 — shared contract, ASMA-8779 plan v1.3 §1
 */
export const AdvocaDescribablePageIds = [...AdvocaNavigationDestinationIds, 'links', 'help', 'logout'];
/**
 * The maximum number of context group ids in `AdvocaTabBarMetadata.menuOrder`, and of context group
 * keys in `AdvocaTabBarMetadata.descriptions`. Pages do not count against it.
 */
export const AdvocaContextGroupLimit = 50;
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
export const advocaNavigationDefaultDescriptions = {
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
};
/**
 * The maximum number of workspace contexts a customer may order or describe in
 * {@link AdvocaTabBarMetadata}.
 *
 * @remarks
 * Workspace contexts are artifact `contexts.id` UUIDs of the `WORKSPACES` context group. The limit
 * applies to both `contextOrder` and the key count of `contextDescriptions`.
 */
export const AdvocaWorkspaceContextLimit = 50;
//# sourceMappingURL=advocaNavigation.js.map