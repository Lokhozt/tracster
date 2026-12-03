# Changelog
All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 1.3.3 - 2026-12-02

### Added
- **Compte**: profile photo when file storage is configured — add, change, or remove it; it appears on your account card (stored under `ressources/user-photos/`).
- **Location unavailability**: a dedicated page (same week calendar as member unavailability) to mark when each rehearsal location is unavailable; reachable from **Paramètres → Lieux** and from the scheduling tool.
- **Scheduling**: location unavailability for the selected days and locations is loaded from saved data; the JSON room import still applies mappings but now writes to the database (replacing existing entries for those locations on the imported days).

### Changed
- **Scheduling**: the per-location time-picker cards for unavailability are removed; edit periods on the location unavailability page instead.

### Fixed
- Planning: **Prochain rendez-vous** moves on to the next event once one has started, also in an installed app left open (it kept showing the started event as “En ce moment”).
- Planning: coming back from an event keeps the calendar view (Jour / Semaine / Mois) and the week or month shown.
- Coming back from an item keeps the filters on **Bar** (all / free slots / mine), **Membres** (search, role, competitor), a choreography’s events (past events), and the statistics (mode and selection).
- Choreography videos: thumbtack pin icon and **Épinglée** badge for choreographers; on phones the pin control reflects the new state right after a tap.

## 1.3.2 - 2026-11-23

### Added
- Storage: optional `AWS_PUBLIC_ENDPOINT_URL` for browser upload and playback links when the bucket is behind a proxy.
- Personal Google Calendar: demonstration events sync for members linked via the demonstration’s choreographies (like rehearsals on your calendar).
- Account: toggle whether your birthday appears on the planning (Compte → Préférences).
- Planning filters: **Show birthdays** checkbox (remembered on your device).
- **Mes vidéos** (Plus menu, and the sidebar on desktops): the pinned videos of every choreography you take part in, in one place, with a filter per choreography.
- **Bar** tab: organisers can fill a party's free bar slots from its sheet ("Ajouter des bénévoles").
- **Indispos**: edit a period (pen) as well as delete it (bin), from one bar that opens as soon as a period is created or selected.
- **Site**: MOTD management from settings page

### Changed
- Message of the day: edited in **Paramètres → Paramètres du site** (top of the form) instead of the `MOTD` environment variable.
- Choreographies: one control row like the planning's (on phones Les miennes / Toutes, a search button and the filters; the representation filter moves to the filter sheet).
- Choreography overview: the next rehearsal is the planning's compact card, with the planning's Dispo / Indispo / Peut-être switch inside it; the next performance moves to the Events card.
- Choreography resources: the Spotify song comes first as a compact player (no pin button: it already leads the resources, and it no longer shows among pinned resources), then the videos, then the other resources (two per row on large screens).
- Videos (choreography resources and **Mes vidéos**) work like a video site: a feed of large thumbnails; on phones a tap opens the video over the page with a close button and the next videos below, and turning the phone sideways plays it full screen. Swipe it down, on the video too (or tap the arrow, or Back), for a mini player above the bottom bar that keeps playing while you browse; tap it to open it again. A link with the video opens it.
- Planning on phones: "Prochain rendez-vous" is one short row, and "Les miens / Tous", search and filters share a single row, so the calendar shows on the first screen.
- **Indispos** on phones: the "Indisponibilité enregistrée / Annuler" toast and the floating panel are replaced by that bar, which no longer overlaps the + button.
- **Bar** and **Mon activité** use the full width on tablets.
- 
### Fixed
- Image viewer (choreography resources, documents): opens over the whole screen on phones (it showed inside the page section, behind its buttons). Icon buttons that fit a phone, pinch and double tap to zoom, drag to move a zoomed image. Back (gesture or button) closes the image instead of leaving the page.
- Videos: uploaded videos show a still of the video (as a phone gallery does) instead of a blank tile, which looked white in the dark theme.
- Planning and Choreographies: coming back from an event or a choreography keeps the filters (my / all, search, past events, bar, types, representation).
- Choreography overview: the Resources card is always shown (with the number of resources), so participants can open the resources even when none is pinned.
- **Bar**: a party with a long name no longer pushes every card past the edge of the phone screen.

## 1.3.1 - 2026-11-17

### Added
- **Bar** tab: the coming parties with bar slots, with your slots and free places at a glance; take or leave a slot with + / −, and tap a party to see who is at the bar.
- Planning: take a bar slot straight from a party's "＋ Bar 2/3" chip.
- Android: share a video, photo, audio file or link to TRACker from any app (e.g. the gallery) to add it as a choreography resource, with an upload progress bar.
- Choreographies -> Events: Added a toggle button to display past events.

### Changed
- **Mon activité** moves to the Plus menu; its bar slots tile is removed.
- Planning: rehearsal availability is a compact Dispo / Indispo / Peut-être switch that answers at once; day blocks show the month.

### Fixed
- Leaving a party (or being removed by an organiser) now frees your bar slot.
- Planning: the + button no longer blinks when an answer is saved.

## 1.3.0 - 2026-11-16

### Changed
- UX/UI overhaul by Kaldeshara. See https://github.com/Lokhozt/tracster/commit/3ad49ee683b3aea3808e991be42bac2a0fd3b84c

## 1.2.8 - 2026-11-11

### Added
- Documents, **Trac Bar**: admins can show past parties since 1 September (read-only bar slots) via a checkbox on that section.
- Planning page: **Planning filters** panel is collapsible; open or closed state is remembered on your device.
- Settings → **Stats** (by representation): export the selected representation as a PDF roster with each linked choreography’s choreographers and participants.

### Changed
- Planning page: event-type filters sit above the calendar; toggling filters keeps the page steadier (less scroll jump, calendar day cells keep height when events are hidden).

### Fixed
- Documents page: switching categories in the sidebar on large screens works again after the first selection.

## 1.2.7 - 2026-11-09
Party time !

### Added
- Optional message-of-the-day banner when `MOTD` is set in the environment.
- Seasonal themes: autumn styling with falling leaves 15 October – 30 November; Christmas lights and styling 1 December – 6 January; disable site-wide with `DISABLE_SEASONAL_STYLE` or per user in account settings.
- `APP_LOGO_PATH` to override the app logo (default `LOGO.png` from storage, or a path/URL).
- Events list: users who can create events can duplicate an event from the list; the create form is prefilled with type, description, location, dates, and participation options.
- Party events (“Soirée”): new event type with up to three **bar volunteer** slots, separate from the regular participant list.
- Documents: **Trac Bar** category listing upcoming parties and open bar slots (claim or release a slot); toggle between parties needing volunteers (default) and all upcoming parties; listed second after the first document category, not the default section unless it is the only category.
- Schedule (planning) page: reminder banner when a party in the next two weeks still has free bar slots, with a link to the event.
- Party create/edit: option to enable or disable bar volunteer slots; standard participation settings (join, requests, visibility) like other generic events.

### Changed
- Party bar volunteers are stored separately from event participants; existing party sign-ups were migrated to bar slots.
- Party events: claiming a bar slot also adds the member to the event participant list.
- Schedule and events pages: double-click a category filter to show only that type, or show all when it is already the sole visible type (long-press on small screens).
- Planning calendar and upcoming events list: event-type colors aligned with category filter chips (including Party).
- Add participants: searchable multi-select grid (names only, tap to toggle selection, at least two columns) when adding members to events, choreography participants, or groups; assign several people in one step. Adding a choreographer stays a single-choice dropdown.

### Fixed
- French UI: missing label for the choreography rehearsal statistics link.

## 1.2.6 - 2026-10-24

### Added
- Choreography resources: pin a resource so it appears on every rehearsal page for that choreography.
- Scheduling and planning edit: edit history for moves and swaps, with Ctrl+Z to undo and Ctrl+Shift+Z to redo.
- Scheduling and planning edit: with a rehearsal selected for availability, hold Shift and hover another rehearsal of the same length to preview swap conflicts in a three-column tooltip; Shift+click applies the swap.
- Planning calendar edit: clicking empty space clears choreography and participant selection.

### Changed
- Scheduling tool: updated scoring weights (documented in `scheduling_tool.md`).
- Scheduling tool: default days are the weekend after the upcoming one (Saturday and Sunday).
- Choreography resources: pinned resources are listed first, then newest first.

### Fixed
- Scheduling tool: adding location unavailability on the default day after changing rehearsal days.
- Swap preview tooltip when Shift is pressed while the pointer is already over a rehearsal.
- Native rehearsal tooltips are hidden while Shift is held during swap preview.

# 1.2.5 - 2026-10-17

## Added
- Planning page: admins can edit rehearsal planning for a chosen period with the same editor as the scheduling tool, then apply changes.

## Changed
- Increased weigth penalty for missed past rehearsals from -1 to -4 

## Fixed
- Hiding title in planning export now replace the title with the type of event.

## 1.2.4 - 2026-10-13

### Changed
- Updated event edit page. Removed choreography mentions
- Updated planning display and planning export to display rehearsal sub-groups
- Scheduling tool: an unavailable participant costs an extra point per past rehearsal of the choreography they missed.
- Scheduling tool: candidate planning that are identical are removed.

### Added
- Participants statistics on choreographies. (Choreographer only)
- Added stats per representation and per user. (Admin only)
- Scheduling tool: participant attendance (participated / participant) shown on candidates and in the edit step conflicts.

## 1.2.3 - 06-10-2026

### Added
- Added pages for Privacy Policy and Terms of service in a footer
- Added "En ce moment" on running events.

### Changed
- On a rehearsal, every participant can see the participant list, as can managers and higher roles.
- On the planning page. The event list only load event by increment of 10. Instead of loading every upcoming events.
- Running event now still display on the event list.
- Revamp calendar page: Remove redondant titles, replaced button text by icon.
- Schedule on small screen alway display the whole week on 2 rows.

### Fixed
- Fixed event not displaying on the upcoming event when they already started.

## 1.2.2 - 01-10-2026

### Added
- Demonstrations can link either a full choreography or one of its groups. Linking automatically adds the choreography or group participants to the event.
- A demonstration can now store a WhatsApp link, shown as a button beside its title
- Options to planning export

### Changed
- Managers can now change every event, including ones they did not create.
- Event editing now opens from a button beneath the event details on a dedicated page.
- Event descriptions preserve line breaks on the event page.

## 1.2.1 -  30-09-2026

### Added
- On a rehearsal, managers and higher roles can run a manual availability check. It sets each participant to available or unavailable from their unavailability periods.

### Fixed
- On the scheduling edit step, the “all choreographers unavailable” color is not applied for choreographers who have no availability during the planning period.

### Changed
- The scheduling tool now starts with no rest between choreographies. The gap can still be raised above 0.

## 1.2.0 - 28-09-2026

Documents, what's app & viewers.

### Added
- A choreography can store a WhatsApp link when it is created or edited. When a link is set, a WhatsApp button appears beside the title on the choreography page.
- WhatsApp links added as choreography resources or association documents show the same WhatsApp button.
- Association documents. Uses the same link/file upload flow and media players as choreography resources (YouTube, Spotify, Google Docs, audio, video, images).
- Spotify and Google Docs links (Docs, Sheets, and Slides) are embedded on documents and choreography resources, alongside YouTube. Each link has buttons to copy or open the original URL.
- PDF files open in an inline viewer on documents and choreography resources.
- Word (.docx) and Excel (.xlsx) uploads open in an inline viewer on documents and choreography resources.

### Changed
- Google Calendar events are not created, updated, deleted, or synchronized while the app runs outside production.
- Adding a choreography resource opens a dedicated page, then returns to that choreography’s resources.
- Rehearsal in choreography page are now listed form latest to oldest
- Each document on the documents page shows an icon for its type, including images, audio, video, PDF, Word, spreadsheets, presentations, text, and supported links.

### Fixed
- The browser tab icon now uses the association logo instead of the default Next.js favicon.

## 1.1.2 - 27-09-2026

### Added
- The scheduling edit step can color 10-minute intervals by participant and choreographer availability for a selected choreography, including participant conflicts with other rehearsals.
- Added a button in repetition to go the the associated choreography.
- Rehearsals created by the scheduling tool come with availability answers already filled for their participants and choreographers: unavailable when one of their unavailability periods overlaps the rehearsal, available otherwise.
- The rehearsal page shows how many participants marked themselves available as “available/total participants available”, above the availability list.
- Manager role: Managers can create events, including when event creation is turned off for regular users.

### Changed
- Rehearsal now are created with the title being the choreography name.
- In the event page, rehearsal now append the name of the choreography to the event type

### Fixed
- Event card not being filled properly.

## 1.1.1 - 23-09-2026

### Added
- Scheduling candidates and the optional edit step list choreographers who are unavailable, separately from participants.
- On the modifying step of scheduling added the possibility to display unavailability and participation of a selected user. 
- The edit step lists participants who are unavailable for the whole planning period.
- Rehearsal hover tooltips in the scheduling calendars show choreographers, unavailable participants, and participants already in another overlapping rehearsal.
- The scheduling tool can import a JSON file of room unavailability and map each salle to a location, with the option to ignore rooms.
- Location unavailability is shown as grey empty events on generated candidate calendars, and as immovable grey “unavailable” boxes on the edit calendar.

### Changed
- Scheduling scoring now treats a slot with no available choreographer more severely, and penalizes a short midday break (less than half an hour between 12h and 14h) in addition to a fully blocked lunch.
- Generated plans favour rehearsals their choreographer can attend: a choreographer scheduled in two pieces running at the same time is now penalized and reported as a caveat on the candidate.
- The planning algorithm places pieces whose choreographers have unavailability during the period before the others, so those rehearsals get the slots their choreographer can actually attend.
- Rehearsals that start before 9h or end after 20h are discouraged more strongly; gaps between a participant’s rehearsals and long consecutive streaks weigh less.
- Participants unavailable for the whole planning period are omitted from per-rehearsal conflicts on the edit step.

## 1.1.0 - 22-09-2026

### Changed
- Improvement to planning algorithm:
    -Scores a new rehearsal as a delta instead of rescoring the whole partial plan.
    -Builds room/person occupancy only for the ~300 beam survivors.
    -Prefers start times that pack against existing rehearsals and lunch/midday edges, then samples the rest.
    -Caps placements per item and spreads them across locations and days.
    -Places constrained, high-overlap items first.
    -Deduplicates identical states and keeps more structurally different partials in the beam.

### Fixed
- Fixed planing not starting at 9am due to a Locales issue
- Line breaks typed in a choreography description are kept when the description is displayed on the choreography page.

## 1.0.4 - 21-09-2026

### Added

- Choreography creators (and admins) can transfer ownership of a piece to another choreographer on it.
- Participants can mark themselves as not participating from event cards and the event page.
- Joining or leaving a repeating event asks whether to apply that answer to all future occurrences.
- The choreography page can be searched by choreography name, choreographer, representation, or tag.

### Changed

- The choreography page uses a settings-style section menu. Overview shows the title, description, choreographers, participants (A–Z), and tags. Resources, groups, representations, demonstrations, rehearsals, editing, and admin actions each have their own section.
- Update to choreography cards
- Hiding events you are not participating in also hides them on the planning calendar and omits them from the image export.
- Event cards show a green “I'm participating” or red “I'm not participating” label instead of a checkmark.
- The choreography tag filter has been removed.
- Members on the settings page, event and choreography participant lists, and add-participant pickers are ordered by first name.

### Fixed
- Fixed registering password leaking into the registering email field
- The start and end times at the top of an event page no longer differ from the time that was set; they were formatted in the server's timezone instead of the reader's.
- Generated plannings start at 9h again. They followed the hosting server's timezone (UTC in production) instead of the association's, which pushed every rehearsal later in the day. The timezone is set with `APP_TIMEZONE` and defaults to `Europe/Paris`.
- Linking an existing representation to a choreography no longer lists representations that have already ended.
- The choreography representation filter no longer lists representations that have already ended.


## 1.0.3 - 17-09-2026

### Added

- Admins can delete a member from that person’s page. Deleted people are removed from every event and choreography; pieces and events they created are kept.
- Members can be marked as competitors. This is a status, not a role, and can be set or unset from Account or that person’s settings page.
- Training is a built-in event type visible only to competitors (and to admins managing the calendar).
- Events, rehearsals, trainings, and custom event types can repeat every chosen weekday for a number of weeks. Representation, festival, competition, and demonstration cannot. Editing or deleting one occurrence can apply to the rest of the upcoming series.
- Possibility to export planning as an image based on the current filters.
- Site setting to show birthdays on the planning
- Admins can toggle birthday display on the setting page
- When `REGISTERING_PASSWORD` is set, creating an account asks for that password before personal details.
- In the scheduling tool, possibility to export the planning as an image before generating the repetitions.
- `make db-from-dump DUMP=/path/to/dump.sql` replaces the local Docker database with a SQL dump.

### Changed

- The settings page lists its categories (site settings, association calendar, event types, locations, members) in a side menu and shows only the selected one instead of stacking every section. On small screens the categories fill the width and give way to the chosen one, with a link back to the list.

## 1.0.2 - 2026-09-14

### Added

- The choreographies page can be filtered to pieces linked to a selected representation. The choice is stored in a cookie.
- The events and planning pages remember the “hide events I’m not in” filter in a cookie. 

### Fixed

- Creating an event no longer counts as being in it for that filter.

### Changed

- Event cards on the schedule and events pages are tinted with their event-type color, matching the filter chips and the calendar.
- The event-type filter on the planning page sits below the calendar.


## 1.0.1 - 2026-09-09

### Added

- Scheduling tool: locations can be marked "Prefer this location" in step 2. Each rehearsal placed in a preferred location adds 1 to the candidate score.
- Scheduling tool: choreography/group selections and durations can be exported as named collections and imported later. Importing replaces the current list without linking subsequent edits to the saved collection; exporting an existing name overwrites it.
- Scheduling tool: an optional final edit step lets admins drag generated rehearsals to another time, day, or location. Participant unavailability and overlapping-rehearsal conflicts are recalculated after every move.
- Admins and the owner can edit any member's unavailability from the unavailability page by choosing that person in a dropdown.
- Admins and the owner can generate a one-time password reset link for a member from that member's page. The link expires after 1 hour, 24 hours, or 7 days, and creating a new one or revoking it invalidates the previous link.


### Fixed

- Scheduling tool: the generated candidates are no longer near-copies of each other. Candidates were only compared on 30-minute time buckets, so the same plan shifted by ten minutes counted as a separate option. Two plans are now the same option when every rehearsal keeps its location and no rehearsal moves by an hour or more, and fewer than three candidates are returned when there is no real alternative.
- Scheduling tool: candidates now open the day at 09:00 instead of drifting into the afternoon. The score was flat across the whole 09:00-20:00 window, so packing rehearsals into the longest contiguous block (the afternoon, once the midday break splits the day) scored as well as using the morning. Each started hour between a day's first bookable minute and its first rehearsal now costs 1 point.

### Changed

- Event, rehearsal, representation, demonstration, and choreography cards open when clicked anywhere on the box, instead of only on the title. Buttons and links inside a card, such as edit, delete, join, and availability, keep their own behaviour.
- Scheduling tool: removed the (already inert) scoring penalty for rehearsals starting before 10:00.
- On small screens, the hour labels on the unavailability week grid stay pinned to the left while the days scroll sideways.
