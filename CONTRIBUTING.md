# Contributing to Study Hub

## Report a problem

[Open an issue](https://github.com/karabarez/studyhub/issues/new/choose). For a correction, include the chapter, outcome number, current wording, your proposed explanation and a reference with its syllabus year or page. Write in your own words. Leave names, scores and copyrighted exam scans out of reports.

## Make a change

Fork the repository, create a branch and open `index.html` locally. Edit that file directly. There is no build step.

| Area | Search for |
| --- | --- |
| Chapter text and quizzes | `const chapters` |
| Learning outcomes | `const syllabusCoverage` |
| Illustrations | `function figure` |
| Navigation | `function renderNav` |
| Command word search | `function showCommands` |

Keep the diff focused. Avoid reformatting the entire file. Some saved progress uses list positions, so inserting or reordering checklist entries can silently move a learner's ticks. Include a migration and a test if you change existing keys.

## Check your work

Run `node tests/check.mjs` from the repository root with Node.js 20 or newer. No packages are required. This checks syntax and data consistency. Review accuracy separately against the relevant syllabus.

For offline changes, run `node --test tools/precache-audit/test.mjs` too. The [MIT utility](tools/precache-audit/) compares manifest URLs with the cache list. Its license covers only that directory. Test offline behavior separately in a browser.

Use a fresh browser profile for manual testing.

1. Open a chapter, tick one outcome, reload and reopen the chapter. Check that the same outcome remains selected when browser storage is available.
2. Search for a command word, then clear the search. Check that all entries return.
3. At a width of 375 pixels, use the keyboard to reach the changed control and check that its focus is visible.

In your pull request, describe the problem, what changed and which checks you ran. Include before and after screenshots for layout changes.
