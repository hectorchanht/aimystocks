# Tools

## break-check.py

Shows that the tests catch real breaks. It breaks one line of `src/` at a time, runs the suite, and puts the line back.

```bash
python3 tools/break-check.py          # every break, about 7 minutes
python3 tools/break-check.py candles  # only the breaks with "candles" in the name
```

Run it after adding tests, and add one entry to `BREAKS` for each new behaviour a test covers.

- `CAUGHT`: a test failed, as it should. The names of the tests follow.
- `SURVIVED`: no test noticed. Write or fix a test.
- `NO MATCH`: the source line changed. Update the entry.

If the only name listed is a known bug (`test.fails`), count it as survived: that test turned red because the bug went away, not because it guards the line.
