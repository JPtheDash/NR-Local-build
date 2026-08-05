# Article editorial workflow

The `@sanity-labs/sanity-plugin-workflows` plugin reads a single
`workflow.definition` document per document type. The board and the in-Studio
status path will not render until that document exists in the dataset.

`article.workflow.json` is the seed for the **article** workflow. It is the
starting point editors own and edit in the Studio thereafter — it is not read
by application code at runtime.

## Stages

Draft → Review → Scheduled → Proof → Ready for Final Production → Published.

`article.workflow.json` is the full **catalog** of stages (labels, colours,
icons, roles, publishing flags). The actual path a given article follows is
resolved in code from two fields, in `src/lib/workflow/article-workflow.ts`:

- **`thinkpiece`** — a long piece adds the **Proof** copy-edit pass; short
  News/Corner posts skip it.
- **`isForFastTrack`** — an ASAP article drops the **Scheduled** stage and goes straight
  to Ready for Final Production.

So the four resolved paths are:

|                               | Scheduled                                                   | ASAP (`isForFastTrack`)                         |
| ----------------------------- | ----------------------------------------------------------- | ----------------------------------------------- |
| **Post** (`thinkpiece` falsy) | Draft → Review → Scheduled → Final Prod → Published         | Draft → Review → Final Prod → Published         |
| **Piece** (`thinkpiece`)      | Draft → Review → Scheduled → Proof → Final Prod → Published | Draft → Review → Proof → Final Prod → Published |

Both surfaces consume that one resolver: the **board** refuses drops onto a stage
that is off the article's path, and the **article edit screen** shows only the
article's own path with Advance / Send-back controls.

### Scheduled

Scheduled is an editorial **status checkpoint**. Moving an article into Scheduled
does **not** require the article to be complete — the remaining required fields are
filled in afterwards, in Ready for Final Production. The one thing Scheduled does
require is a planned **Publish Date** (`scheduledPublishAt`): if it is missing when
an article is dropped into the Scheduled lane (or advanced to Scheduled on the edit
screen), a popup collects it before the move.

### Ready for Final Production

This is where validation and real scheduling happen:

- **Validation gate** — an article cannot enter Ready for Final Production unless
  `validateDocument` passes (no schema errors). The same check also gates an
  immediate publish.
- **Auto-scheduling** — when an article enters Ready for Final Production with a
  Publish Date set, the code creates a Sanity publish schedule (via the
  [Scheduling API](https://www.sanity.io/docs/http-reference/scheduling)) that
  publishes the document at that date. ASAP articles have no Publish Date, so
  nothing is scheduled — they are published manually from the Published lane.
- **Cancellation** — moving an article back out of Ready for Final Production (to
  an earlier stage, or publishing it immediately) cancels the pending schedule.

The scheduling logic lives in `src/lib/workflow/schedule-publishing.ts` and is
shared by both the board and the edit-screen controls.

## Roles

| Role     | Sanity project roles      | Notes                                     |
| -------- | ------------------------- | ----------------------------------------- |
| Author   | `contributor`             | Writes and submits own drafts.            |
| Editor   | `editor`, `administrator` | Review onward.                            |
| Producer | `editor`                  | Final production, scheduling, publishing. |

> **Open with editorial:** Producer and Editor both map to the `editor` project
> role today because Sanity's default roles can't distinguish them. To gate
> off-ramps and producer-only actions properly, add a custom `producer` project
> role and update `projectRoles` here.

## Studio wiring

- `workflowsPlugin({ actions: false })` disables the plugin's _linear_ "move to
  next stage" action (it can't branch). Transitions are driven by our board and
  edit-screen controls instead.
- The plugin's document-level **publish-gating validation** and **audit trail**
  are left active — publishing is blocked unless the article has reached a stage
  with `enablePublishing: true` (Ready for Final Production).
- `schema/index.ts` swaps the plugin's status-path document input on `article`
  for `ArticleWorkflowDocumentInput`, which renders the resolved path.

## Seeding the document

Review `article.workflow.json`, then create it in the target dataset:

```bash
# from packages/sanity, against your dataset
npx sanity documents create packages/sanity/workflows/article.workflow.json \
  --replace --dataset <dataset>
```

Or paste it into a new `workflow.definition` document in the Studio.
