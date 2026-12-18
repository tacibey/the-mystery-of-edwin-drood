# The Mystery of Edwin Drood - completed

> Charles Dickens died in 1870 with his last novel unfinished: six of twelve numbers printed,
> twenty-three chapters, and no word of how it was to end. This is the rest, written by a mind that
> read the whole unfinished book and six of Dickens's novels **in one context**, and published with
> its evidence.

**It is a completion, not Dickens's text, and it is never called a lost ending found.**

## Made with SubQ Savant 1.4 and mind.txt

The work was done with **SubQ Savant 1.4** (`subq-savant-1.4`), a long-context model that reads up to
four million tokens in a single request, inside **the `.mind.txt` format**: one plain-text file that carries a mind's architecture above and its memory below, read together as one document - a *Memory-in-Mind* system prompt, not a prompt with a library beside it.

The mind that wrote this book is [`dickens.mind.txt`](dickens.mind.txt), in the root of this repository. Its memory was seven of Dickens's own books, the unfinished one first:

| The memory | tokens |
|---|---:|
| The Mystery of Edwin Drood - the unfinished book | 134,802 |
| Our Mutual Friend | 452,740 |
| Bleak House | 484,829 |
| Little Dorrit | 470,115 |
| Great Expectations | 248,623 |
| Martin Chuzzlewit | 470,054 |
| Barnaby Rudge | 354,651 |
| **Total in one context** | **2,615,814** |

The memory was chosen by the mind itself, and it is read as evidence, not as voice: the unfinished book decides, the novels testify beside it.

## Where things are

| | |
|---|---|
| The whole book, printed and written | [`book/assembled.md`](book/assembled.md) |
| The completion alone | [`book/drood.md`](book/drood.md) |
| The second independent run | [`book/assembled-pi-run.md`](book/assembled-pi-run.md), [`book/drood-pi-run.md`](book/drood-pi-run.md) |
| The records of both runs | [`records/`](records/) - the solution cards, the ledgers, the logs, the blind tests |
| The mind file | [`dickens.mind.txt`](dickens.mind.txt) |
| The site as published | [`site/index.html`](site/index.html) - live at <https://dickens.mindtxt.workers.dev> |
| The book reader | <https://dickens.mindtxt.workers.dev/book/> |
| The `.mind.txt` format | <https://format.mindtxt.workers.dev> - code in <https://github.com/tacibey/mindtxt> |
| A working example of the format | <https://alis.mindtxt.workers.dev> - ALIS, 24,444 minds |

## The numbers

| | chapters | words |
|---|---:|---:|
| Printed by Dickens | 23 | |
| Written by the mind | 34 | 88,185 |
| **The whole book** | **57** | **183,911** |

The printed chapters are unaltered: each of the twenty-three was checked against the Project Gutenberg text and found identical (five-word overlap 1.000 in every chapter). The completion was written in six numbers, none below the shortest printed one.

## Two runs, one solution

Two independent runs were made, in different harnesses and sessions, neither reading the other. Both found the same solution in its essentials - John Jasper, the murder by scarf and opium, the body in a tomb under quick-lime, the watch and shirt-pin thrown into the Weir, Datchery is Bazzard - and differed only where the printed book leaves the choice open: the exact tomb, the fate of the ring, how Jasper dies.

## What it did not win

Neither run passed the blind gauntlet. Given one printed passage and one written passage with the labels stripped, the critic chose the printed Dickens every time and called the continuation a good pastiche. Both records say so, with the repairs made afterwards and the tests not run. A loss written down is worth more than a won sentence that is false.

## Licence

Dickens's text is in the public domain. The completion and the site are released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): share and adapt with attribution. No modern edition is reproduced here.
