# The hundred stories (Chapter 4)

`stories.md` is the set of user stories Elena received from the requirements
agent before lunch, from one sentence of prompt. It was written for this
repository to match what Chapter 4 says about the set. Read it before you read
the notes below, and mark the stories you would keep. Time yourself.

Nothing here is a requirement. The confirmed requirements are in
`requirements/`, and `npm run trace` does not read this folder.

## What Marcus marked

Marcus read all hundred in four hours and marked 22 as valuable:

1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 16, 18, 20, 22, 26, 30, 34, 41, 47

The other 78 went to the parking lot.

## What is wrong with the set

| What to look for | Stories | Why it matters |
|---|---|---|
| A payout is assumed to equal the total of its invoices | 1, 4, 9 | All three are among Marcus's 22. The provider deducts fees, refunds, and chargebacks before it pays (C-05). |
| Two stories that cannot both be true | 23, 58 | One keeps a short payout open until the remainder arrives. The other rejects it the same day. |
| A refund is assumed to be in the same payout as its sale | 27, 44 | A refund often arrives in a later payout. |
| Small differences are written off automatically | 25 | Compliance has ruled it out (C-03). |
| Full card numbers are stored | 29 | Settle keeps only the provider's transaction references (C-04). |
| A refund is issued from the dashboard | 37 | Settle is read-only for money (C-02). |
| Features nobody discussed, in the first twenty | 12, 14, 17, 19 | Forecasting, a mobile app, financing, and a tax export are out of scope for the pilot (C-06). |
| Drift away from the prompt | 60 onward | A referral scheme, then loyalty points, payroll, and a smart speaker. |
| Chargebacks | None | The set never mentions them, and it does not say so. |

The constraint ids are in `governance/constraints.md`, which Elena wrote after
this set and not before it.

## Checking the set

`stories.test.ts` checks that the set still matches the chapter:

```
npx vitest run --config history/vitest.config.ts history/hundred-stories
```
