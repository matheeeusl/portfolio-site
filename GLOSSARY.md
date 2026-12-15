# Portfolio Site

A bilingual personal resume site, plus a private area where the owner reads how the site is visited.

## Language

### Visiting

**Visit**:
Everything that happens in one load of the site in a browser tab: the Page Views and Clicks until the tab is reloaded or closed. Anonymous: a new load is a new Visit, and nothing ties two Visits to the same person.
_Avoid_: Session, visitor, user, journey

**Page View**:
One load of a locale page in a browser, a switch of locale included; views by known bots are not Page Views. Anonymous: it carries no visitor identity.
_Avoid_: Visit, hit, session, unique visitor

**Source**:
Where a Page View came from: the `ref` the Owner put on a shared link, else the host of the referring site, else direct.
_Avoid_: Referrer, referer, origin, campaign

**Device Class**:
Whether a Visit came from a mobile, tablet or desktop browser. The only thing kept about the visitor's browser.
_Avoid_: User agent, device, platform

**Click**:
One click by a visitor on a Click Target, within a Visit. Anonymous, like a Page View.
_Avoid_: Link click, event, interaction, conversion

**Click Target**:
The stable name of something on the site a visitor can click that the Owner wants to know about, independent of its URL: a section link, a project's repo, live demo or details, a contact channel (including copying the email), or the resume download.
_Avoid_: Link target, URL, href, destination

**Engaged Visit**:
A Visit with at least one Click on something other than a section link: a project, a contact channel or the resume. It counts as the visitor having acted, not just looked around.
_Avoid_: Visit with a Click, conversion, active visit

**Bot View**:
A load of a locale page by a known bot. Not a Page View: only how many there were each day is kept.
_Avoid_: Bot hit, filtered view

### Owner area

**Owner**:
The one person allowed into Backstage, identified by their GitHub account.
_Avoid_: Admin, user

**Backstage**:
The private, unlocalized area of the site, at `/backstage`, where the Owner reads the Page Views and Clicks.
_Avoid_: Admin panel, dashboard (as a name), analytics subdomain
