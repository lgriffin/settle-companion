# One hundred user stories for Settle

The first set from Settle's requirements agent, in the order the agent wrote it.
Elena gave it one prompt:

> Generate comprehensive user stories for Settle, a product that automatically
> matches payment provider payouts to invoices for small businesses.

Nobody has confirmed any of these stories. Elena archived the set. `README.md`
in this folder says what is wrong with it.

## Story 1

As a bookkeeper, I want Settle to find the set of open invoices whose total equals the payout amount and mark them as paid, so that I do not have to match them by hand.

Acceptance criteria:

- Settle searches the open invoices for a set whose total equals the payout.
- When one set is found, every invoice in it is marked as paid.
- The payout is shown as matched.

Edge case: More than one set of invoices adds up to the payout amount.

Related: story 4, story 9.

## Story 2

As a bookkeeper, I want payout reports from the payment provider to be imported into Settle, so that I do not have to download them myself.

Acceptance criteria:

- Each payout shows its date, amount, and currency.
- Each payout lists the transactions it contains.
- The time of the import is shown.

Edge case: The provider sends a report that contains no transactions.

Related: story 13, story 20.

## Story 3

As a bookkeeper, I want my open invoices to be imported into Settle, so that payouts have something to be matched against.

Acceptance criteria:

- Each invoice shows its number, customer, total, and currency.
- Invoices that are already paid are not imported.
- The number of invoices imported is shown.

Edge case: An invoice has no number.

Related: story 2, story 20.

## Story 4

As a small business owner, I want a payout to be marked as fully matched when its amount equals the total of my selected invoices, so that I know the money has arrived for them.

Acceptance criteria:

- The total of the selected invoices is shown beside the payout amount.
- When the two are equal, the payout can be marked as matched.
- When they differ, the payout cannot be marked as matched.

Edge case: The selected invoices are in different currencies.

Related: story 1, story 9.

## Story 5

As a bookkeeper, I want to see which invoices a payout covers, so that I can answer a question about it without opening a spreadsheet.

Acceptance criteria:

- Opening a payout lists the invoices matched to it.
- Each invoice shows the amount allocated to it.
- Opening an invoice shows the payout that covers it.

Edge case: A payout covers more invoices than fit on one screen.

Related: story 2, story 3.

## Story 6

As a bookkeeper, I want Settle to suggest a match for each payout, so that I can start from a proposal instead of an empty screen.

Acceptance criteria:

- Each unmatched payout shows a suggested set of invoices where one exists.
- A suggestion is labeled as a suggestion.
- Nothing changes until I act on it.

Edge case: No open invoice fits the payout.

Related: story 7, story 16.

## Story 7

As a bookkeeper, I want to approve a suggested match before it is recorded, so that nothing changes in my books without my agreement.

Acceptance criteria:

- A suggestion has an approve action.
- The match is recorded only after approval.
- The name of the person who approved it is stored.

Edge case: Two people approve the same match at the same time.

Related: story 6, story 15.

## Story 8

As a bookkeeper, I want payouts that cannot be matched to be listed separately for review, so that I know where to spend my time.

Acceptance criteria:

- Payouts with no match appear in a review list.
- The list shows how long each one has been waiting.
- A payout leaves the list when it is matched.

Edge case: Every payout in a batch is unmatched.

Related: story 6, story 18.

## Story 9

As a bookkeeper, I want Settle to mark invoices as paid automatically when their combined total is exactly the payout amount, so that the simple payouts need no attention from me.

Acceptance criteria:

- An exact total is matched without a review.
- The matched invoices are marked as paid.
- A daily summary lists what was matched.

Edge case: Two payouts of the same amount arrive on the same day.

Related: story 1, story 4.

## Story 10

As a small business owner, I want each amount to be shown in its own currency, so that I never add dollars to euros by mistake.

Acceptance criteria:

- Every amount is shown with its currency code.
- Totals are shown separately for each currency.
- A payout is compared only with invoices in the same currency.

Edge case: A customer pays an invoice in a currency I do not normally use.

Related: story 2, story 3.

## Story 11

As a small business owner, I want a clear message on the dashboard before my first payout arrives, so that I know that Settle is working and not broken.

Acceptance criteria:

- An empty dashboard says that no payouts have arrived yet.
- The message says when the next import will run.
- The message disappears after the first payout.

Edge case: The first import fails before any payout arrives.

Related: story 13, story 22.

## Story 12

As a small business owner, I want a cash-flow forecast for the next 90 days based on my past payouts, so that I can plan my spending.

Acceptance criteria:

- A chart shows expected payouts by week.
- The forecast updates after each payout.
- I can compare the forecast with what arrived.

Edge case: My account has less than a month of history.

Related: story 17, story 52.

## Story 13

As a bookkeeper, I want to be told when a provider report cannot be read, so that I do not assume that everything was imported.

Acceptance criteria:

- A report that cannot be read is listed with the reason.
- Nothing from that report is shown as imported.
- I can ask for the import to be tried again.

Edge case: The same report fails three times in a row.

Related: story 2, story 22.

## Story 14

As a small business owner, I want a mobile app that sends a push notification when a payout arrives, so that I know about my money wherever I am.

Acceptance criteria:

- The app is available for both major phone platforms.
- A notification shows the amount of the payout.
- I can turn notifications off.

Edge case: My phone has been offline for several days.

Related: story 24, story 63.

## Story 15

As an accountant, I want a record of who approved or changed each match, so that I can answer questions during a review of the books.

Acceptance criteria:

- Each action is recorded with a person and a time.
- The record cannot be edited.
- The record can be filtered by date.

Edge case: The person who approved a match has since left the company.

Related: story 7, story 34.

## Story 16

As a bookkeeper, I want to reject a suggested match and give a reason, so that the same wrong suggestion is not made again.

Acceptance criteria:

- A suggestion has a reject action.
- A reason can be entered.
- The rejected set of invoices is not suggested again for that payout.

Edge case: Every suggestion for a payout has been rejected.

Related: story 6, story 7.

## Story 17

As a small business owner, I want to be offered financing against my unpaid invoices, so that I can get cash before my customers pay.

Acceptance criteria:

- Eligible invoices show a financing offer.
- The offer shows the cost.
- I can accept an offer from the dashboard.

Edge case: An invoice is paid while its offer is still open.

Related: story 12, story 61.

## Story 18

As a bookkeeper, I want to search payouts by date, amount, or reference, so that I can find one quickly when a customer asks.

Acceptance criteria:

- Search accepts a date range, an amount, or a reference.
- Results show the status of each payout.
- A search with no results says so.

Edge case: Two payouts have the same reference.

Related: story 5, story 8.

## Story 19

As an accountant, I want a tax export of matched payouts for each quarter, so that I can prepare the sales tax return.

Acceptance criteria:

- The export covers a chosen quarter.
- Amounts are grouped by tax rate.
- The file opens in common tax software.

Edge case: A payout covers invoices from two quarters.

Related: story 34, story 54.

## Story 20

As a bookkeeper, I want a report that is imported twice to be recognized, so that payouts are not counted twice.

Acceptance criteria:

- A payout that already exists is not added again.
- The import summary says how many duplicates were skipped.
- The original payout is unchanged.

Edge case: The second copy contains a corrected amount.

Related: story 2, story 22.

## Story 21

As a small business owner, I want a setup guide that connects Settle to my payment provider, so that I can start without help.

Acceptance criteria:

- The guide has no more than five steps.
- The connection is tested before the guide finishes.
- I can leave and return to the guide.

Edge case: The connection test fails.

Related: story 2, story 30.

## Story 22

As a bookkeeper, I want to see the status of each import, so that I know whether today's figures are complete.

Acceptance criteria:

- The last import shows its start and finish time.
- An import in progress is labeled.
- A failed import is shown in the same list.

Edge case: An import is still running at the end of the day.

Related: story 13, story 20.

## Story 23

As a bookkeeper, I want a payout that arrives short to stay open until the remainder arrives, so that I never close a payout that is not fully paid.

Acceptance criteria:

- A payout below the expected amount is marked open.
- An open payout shows the amount still to come.
- When the remainder arrives, the payout is closed.

Edge case: The remainder never arrives.

Related: story 8, story 22.

## Story 24

As a small business owner, I want a daily email that summarizes new payouts, so that I do not have to sign in every day.

Acceptance criteria:

- The email lists the payouts of the previous day.
- Unmatched payouts are listed first.
- I can unsubscribe.

Edge case: There were no payouts the previous day.

Related: story 14, story 8.

## Story 25

As a small business owner, I want differences of less than 1.00 between a payout and its invoices written off automatically, so that my books always balance.

Acceptance criteria:

- A difference below 1.00 is recorded as a loss.
- The payout is then marked as matched.
- The limit can be changed in the settings.

Edge case: There are many small differences in one month.

Related: story 9, story 38.

## Story 26

As a bookkeeper, I want to run an import again for a chosen date, so that I can recover from a day that went wrong.

Acceptance criteria:

- A past date can be chosen.
- The import runs for that date only.
- Payouts already imported are not duplicated.

Edge case: The chosen date is before the account was opened.

Related: story 20, story 22.

## Story 27

As a bookkeeper, I want a refund to be matched to the original sale inside the payout that contains both, so that the two cancel each other out.

Acceptance criteria:

- The refund and the sale are found in the same payout.
- The refund is shown beside the sale.
- The net amount is used for matching.

Edge case: The payout contains two refunds of the same amount.

Related: story 1, story 44.

## Story 28

As a small business owner, I want to choose how often Settle imports my payouts, so that the figures are as fresh as I need.

Acceptance criteria:

- Imports can run hourly, daily, or weekly.
- The next import time is shown.
- A change takes effect from the next import.

Edge case: Two imports overlap.

Related: story 22.

## Story 29

As a developer, I want the full card number to be stored with each transaction, so that payouts can be matched to customers more accurately.

Acceptance criteria:

- The card number is stored with the transaction.
- The matching engine compares card numbers.
- The number can be searched by support staff.

Edge case: The same card is used by two customers.

Related: story 1, story 6.

## Story 30

As an administrator, I want to invite colleagues and give each one a role, so that people see only what they need.

Acceptance criteria:

- An invitation is sent by email.
- Each person has one role.
- A person can be removed at any time.

Edge case: The last administrator tries to remove themselves.

Related: story 15, story 48.

## Story 31

As a bookkeeper, I want to add a note to a payout, so that the next person understands what I found.

Acceptance criteria:

- A note can be added to any payout.
- The note shows its author and time.
- Notes appear in the payout history.

Edge case: A note contains a customer's personal details.

Related: story 5, story 15.

## Story 32

As a small business owner, I want to choose the colors and logo of my dashboard, so that it looks like the rest of my business.

Acceptance criteria:

- A logo can be uploaded.
- Two colors can be chosen.
- A preview is shown before saving.

Edge case: The chosen colors cannot be read against each other.

Related: story 11, story 41.

## Story 33

As a bookkeeper, I want to filter payouts by status, so that I can work through one kind at a time.

Acceptance criteria:

- Filters exist for matched, unmatched, and in review.
- The filter is remembered when I return.
- The number of payouts for each status is shown.

Edge case: A payout changes status while the filter is on.

Related: story 8, story 18.

## Story 34

As an accountant, I want to export the list of matches to a spreadsheet file, so that I can work with it in my own tools.

Acceptance criteria:

- The export contains the payout, the invoices, and the amounts.
- The export respects the current filters.
- The file name contains the date range.

Edge case: The export contains more rows than the spreadsheet allows.

Related: story 15, story 18.

## Story 35

As a small business owner, I want a chart of payouts by month, so that I can see whether business is growing.

Acceptance criteria:

- The chart covers the last 12 months.
- Each bar shows the total for one month.
- Choosing a bar opens the payouts for that month.

Edge case: A month has no payouts.

Related: story 12, story 52.

## Story 36

As a bookkeeper, I want to match several payouts in one action, so that month end goes faster.

Acceptance criteria:

- Several payouts can be selected.
- One action approves all of their suggestions.
- A summary shows what was approved.

Edge case: One of the selected payouts has no suggestion.

Related: story 6, story 7.

## Story 37

As a small business owner, I want to issue a refund to a customer from the dashboard, so that I do not have to sign in to the payment provider.

Acceptance criteria:

- A paid invoice has a refund action.
- The amount can be changed.
- The customer is told by email.

Edge case: The refund is larger than the balance in the account.

Related: story 5, story 40.

## Story 38

As an administrator, I want to set the largest difference that counts as a match, so that Settle follows our own policy.

Acceptance criteria:

- The limit is set as an amount or a percentage.
- The limit applies to new payouts.
- A change to the limit is recorded.

Edge case: The limit is set to zero.

Related: story 25, story 15.

## Story 39

As a bookkeeper, I want keyboard shortcuts for approve and reject, so that I can review a long list quickly.

Acceptance criteria:

- Each action has a shortcut.
- The shortcuts are listed on a help screen.
- A shortcut can be undone.

Edge case: A shortcut conflicts with one used by the browser.

Related: story 7, story 41.

## Story 40

As a small business owner, I want to send a payment reminder when an invoice is overdue, so that customers pay me sooner.

Acceptance criteria:

- An overdue invoice has a reminder action.
- The message can be edited.
- The date of the last reminder is shown.

Edge case: The customer paid an hour before the reminder.

Related: story 3, story 59.

## Story 41

As a bookkeeper, I want every screen to work with a keyboard and a screen reader, so that I can do my job with the tools I rely on.

Acceptance criteria:

- Every action can be reached with the keyboard.
- Every image and control has a text label.
- Text meets a recognized contrast standard.

Edge case: A table is wider than the screen at high zoom.

Related: story 39, story 11.

## Story 42

As an administrator, I want to require a second step at sign-in, so that a stolen password is not enough to get in.

Acceptance criteria:

- A second step can be required for everyone.
- Recovery codes are provided.
- A failed second step is recorded.

Edge case: A person loses their phone.

Related: story 30, story 48.

## Story 43

As a bookkeeper, I want to merge two customer records that are the same company, so that their invoices appear together.

Acceptance criteria:

- Two records can be selected and merged.
- All invoices move to the remaining record.
- The merge can be undone for 30 days.

Edge case: Both records have open invoices with the same number.

Related: story 3, story 18.

## Story 44

As an accountant, I want refunds in a payout to be subtracted from the sale they belong to, so that the matched total is correct.

Acceptance criteria:

- Each refund is paired with its sale in the same payout.
- The sale is reduced by the refund.
- The invoice shows the reduced amount.

Edge case: The refund is for part of the sale.

Related: story 27, story 5.

## Story 45

As a small business owner, I want to split one payout across two business accounts, so that each business sees its own money.

Acceptance criteria:

- A payout can be divided by amount or percentage.
- Each account shows its share.
- The shares always add up to the payout.

Edge case: The amount cannot be divided evenly.

Related: story 5, story 55.

## Story 46

As a small business owner, I want a weekly score that shows how healthy my finances are, so that I can see problems early.

Acceptance criteria:

- The score is between 0 and 100.
- The three main reasons for the score are shown.
- The score is compared with last week.

Edge case: There is not enough data for a score.

Related: story 12, story 35.

## Story 47

As an administrator, I want requests to Settle to be limited for each account, so that one busy account does not slow down the others.

Acceptance criteria:

- Each account has a limit per minute.
- A request over the limit is refused with a clear message.
- The limit can be raised for one account.

Edge case: A normal import reaches the limit.

Related: story 22, story 49.

## Story 48

As an administrator, I want to sign in with our company account, so that there is one less password to manage.

Acceptance criteria:

- Company sign-in can be switched on.
- New people are added on first sign-in.
- Password sign-in can be switched off.

Edge case: The company sign-in service is unavailable.

Related: story 30, story 42.

## Story 49

As a developer, I want a public API for payouts and matches, so that I can connect Settle to our other systems.

Acceptance criteria:

- Payouts and matches can be read through the API.
- Each key has its own permissions.
- The API is documented with examples.

Edge case: A key is used after it has been revoked.

Related: story 47, story 50.

## Story 50

As a developer, I want a webhook when a match is approved, so that our systems are updated at once.

Acceptance criteria:

- A web address can be registered.
- A message is sent for each approved match.
- Failed messages are sent again.

Edge case: The receiving system is down for a day.

Related: story 49, story 7.

## Story 51

As a bookkeeper, I want to undo an approved match, so that I can correct a mistake.

Acceptance criteria:

- An approved match has an undo action.
- The invoices return to open.
- The undo is recorded with a reason.

Edge case: The month has already been closed.

Related: story 7, story 15.

## Story 52

As a small business owner, I want to compare my payouts with those of similar businesses, so that I know whether I am doing well.

Acceptance criteria:

- My figures are shown beside an average.
- The comparison uses businesses of similar size.
- No other business is named.

Edge case: There are too few similar businesses.

Related: story 35, story 46.

## Story 53

As a bookkeeper, I want to lock a month once it is finished, so that nobody changes it by accident.

Acceptance criteria:

- A month can be locked by a bookkeeper.
- A locked month cannot be changed.
- Only an administrator can unlock it.

Edge case: A payout for a locked month arrives late.

Related: story 51, story 54.

## Story 54

As an accountant, I want a month-end report of matched and unmatched payouts, so that I can close the books with confidence.

Acceptance criteria:

- The report covers one month.
- Matched and unmatched totals are shown.
- The report can be saved as a PDF.

Edge case: The month ends while an import is running.

Related: story 19, story 53.

## Story 55

As a small business owner, I want to manage several companies from one sign-in, so that I do not have to switch between accounts.

Acceptance criteria:

- A menu lists my companies.
- Each company keeps its own data.
- A combined total can be shown.

Edge case: Two companies share a customer.

Related: story 45, story 30.

## Story 56

As a small business owner, I want to create and send invoices from Settle, so that I only need one tool.

Acceptance criteria:

- An invoice can be created with line items.
- The invoice is sent by email.
- Its status is updated when it is paid.

Edge case: The customer's address is incomplete.

Related: story 3, story 40.

## Story 57

As a bookkeeper, I want Settle to recognize regular customers and learn how they pay, so that suggestions improve over time.

Acceptance criteria:

- Past matches are used to rank suggestions.
- The reason for a suggestion is shown.
- Learning can be switched off.

Edge case: A customer changes the way they pay.

Related: story 6, story 43.

## Story 58

As a bookkeeper, I want every payout to be fully matched or rejected on the day it is received, so that nothing is left over at the end of the day.

Acceptance criteria:

- Each payout has a final status by midnight.
- A payout that cannot be fully matched is rejected.
- Rejected payouts are listed in a daily report.

Edge case: A payout is received one minute before midnight.

Related: story 8, story 33.

## Story 59

As a small business owner, I want a chat assistant that reminds customers about late invoices, so that I do not have to have awkward conversations.

Acceptance criteria:

- The assistant sends a message when an invoice is late.
- The tone can be chosen.
- Replies are shown in the dashboard.

Edge case: A customer disputes the invoice in their reply.

Related: story 40, story 62.

## Story 60

As a small business owner, I want a referral scheme that rewards me for inviting other businesses, so that I pay less for Settle.

Acceptance criteria:

- I have a personal referral link.
- A reward is added when a business signs up.
- My rewards are listed.

Edge case: Someone refers their own second company.

Related: story 55, story 64.

## Story 61

As a small business owner, I want to see which lenders would finance my invoices, so that I can choose the best offer.

Acceptance criteria:

- Offers from several lenders are listed.
- Offers can be sorted by cost.
- An application is filled in from my data.

Edge case: No lender makes an offer.

Related: story 17, story 12.

## Story 62

As a small business owner, I want to ask questions about my finances in plain language, so that I do not have to learn how reports work.

Acceptance criteria:

- A question can be typed in a box.
- The answer shows the figures it used.
- Past questions are listed.

Edge case: The question is about data that Settle does not have.

Related: story 35, story 59.

## Story 63

As a small business owner, I want to see my latest payout on my watch, so that I can check it at a glance.

Acceptance criteria:

- The latest payout is shown on the watch.
- It updates within an hour.
- No customer names are shown.

Edge case: The watch is not near the phone.

Related: story 14, story 32.

## Story 64

As a small business owner, I want to share my payout milestones on social media, so that customers can see that we are growing.

Acceptance criteria:

- A milestone offers a share action.
- The image contains my logo.
- No amounts are shown unless I choose.

Edge case: I share a milestone and later delete the account.

Related: story 60, story 32.

## Story 65

As a small business owner, I want a loyalty program for my own customers, so that they buy from me again.

Acceptance criteria:

- Points are added when an invoice is paid.
- Customers can see their points.
- Points can be exchanged for a discount.

Edge case: A customer's points expire the day they use them.

Related: story 60, story 56.

## Story 66

As a bookkeeper, I want to scan paper receipts with a phone camera, so that they sit beside my payouts.

Acceptance criteria:

- A photo is turned into text.
- The amount and date are filled in.
- The photo is kept with the record.

Edge case: The photo is blurred.

Related: story 14, story 67.

## Story 67

As a small business owner, I want my expenses to be sorted into categories, so that I can see where my money goes.

Acceptance criteria:

- Each expense has a category.
- A category can be corrected.
- Totals are shown by category.

Edge case: An expense fits two categories.

Related: story 66, story 46.

## Story 68

As a small business owner, I want to pay my suppliers from Settle, so that all of my money is in one place.

Acceptance criteria:

- A supplier can be added.
- A payment can be scheduled.
- The payment appears in the history.

Edge case: The balance is too low on the payment date.

Related: story 37, story 67.

## Story 69

As a small business owner, I want to run payroll from my payout balance, so that my staff are paid on time.

Acceptance criteria:

- Staff and salaries can be added.
- Payroll runs on a chosen date.
- Each person receives a payslip.

Edge case: The payday is a public holiday.

Related: story 68, story 67.

## Story 70

As a small business owner, I want to hold part of each payout in a savings account, so that I am ready for my tax bill.

Acceptance criteria:

- A percentage can be chosen.
- The amount is moved when a payout arrives.
- The balance is shown.

Edge case: I need the money back early.

Related: story 19, story 68.

## Story 71

As a small business owner, I want stock levels to be updated when an invoice is paid, so that I know what to order.

Acceptance criteria:

- Each invoice line is linked to a product.
- Stock is reduced on payment.
- A warning is shown when stock is low.

Edge case: A product is sold before it arrives.

Related: story 56, story 72.

## Story 72

As a small business owner, I want to connect Settle to my online store, so that orders become invoices automatically.

Acceptance criteria:

- Common store platforms are supported.
- Each order creates an invoice.
- Cancelled orders cancel the invoice.

Edge case: An order is changed after the invoice is sent.

Related: story 56, story 71.

## Story 73

As a small business owner, I want a customer portal where people can see their invoices, so that they stop asking me for copies.

Acceptance criteria:

- Each customer has a private link.
- Paid and unpaid invoices are listed.
- Copies can be downloaded.

Edge case: A customer shares the private link.

Related: story 56, story 43.

## Story 74

As a small business owner, I want to offer my customers payment in installments, so that more of them can afford to buy.

Acceptance criteria:

- An invoice can be split into installments.
- Each installment has a due date.
- A missed installment is flagged.

Edge case: A customer wants to pay the whole balance early.

Related: story 40, story 73.

## Story 75

As a small business owner, I want to see which customers are likely to pay late, so that I can ask for a deposit.

Acceptance criteria:

- Each customer has a risk rating.
- The reasons for the rating are shown.
- The rating is updated each month.

Edge case: A new customer has no history.

Related: story 57, story 40.

## Story 76

As an administrator, I want the interface in several languages, so that everyone can work in the language they know best.

Acceptance criteria:

- Each person can choose a language.
- Dates and numbers follow the language.
- Missing translations fall back to English.

Edge case: A translated label is too long for its button.

Related: story 41, story 11.

## Story 77

As a small business owner, I want a dark mode, so that my eyes are less tired in the evening.

Acceptance criteria:

- Dark mode can be switched on.
- It can follow the device setting.
- Charts can still be read.

Edge case: A logo with a white background is used.

Related: story 32, story 41.

## Story 78

As a small business owner, I want to rearrange the panels on my dashboard, so that I see what matters to me first.

Acceptance criteria:

- Panels can be moved and hidden.
- The layout is saved for each person.
- The default layout can be restored.

Edge case: Every panel has been hidden.

Related: story 32, story 11.

## Story 79

As a bookkeeper, I want short training videos inside Settle, so that I can learn a task when I need it.

Acceptance criteria:

- Each main screen links to a video.
- Videos have captions.
- A finished video is marked.

Edge case: A video shows an older version of the screen.

Related: story 21, story 80.

## Story 80

As a small business owner, I want badges when I complete tasks, so that bookkeeping feels less like a chore.

Acceptance criteria:

- Badges are awarded for set tasks.
- My badges are listed.
- Badges can be switched off.

Edge case: A task is undone after the badge is awarded.

Related: story 79, story 64.

## Story 81

As a small business owner, I want to talk to a support agent by video call, so that problems are solved quickly.

Acceptance criteria:

- A call can be booked.
- The agent can see my screen if I agree.
- A summary is sent afterward.

Edge case: Nobody is available in my time zone.

Related: story 79, story 59.

## Story 82

As an accountant, I want to manage all of my clients from one screen, so that I can serve more businesses.

Acceptance criteria:

- Clients are listed with their status.
- One client can be opened at a time.
- Clients can be grouped.

Edge case: A client removes my access.

Related: story 55, story 83.

## Story 83

As an accountant, I want to put my own brand on reports for clients, so that the reports look like my firm's work.

Acceptance criteria:

- A logo and an address can be added.
- Each client can have a different template.
- A preview is shown.

Edge case: The report is sent to a client without a template.

Related: story 82, story 32.

## Story 84

As a small business owner, I want a marketplace of add-ons for Settle, so that I can add features when I need them.

Acceptance criteria:

- Add-ons are listed with reviews.
- Each one shows the data it can read.
- An add-on can be removed.

Edge case: An add-on is withdrawn by its maker.

Related: story 49, story 60.

## Story 85

As a developer, I want to build and sell add-ons for Settle, so that I can earn money from my work.

Acceptance criteria:

- Add-ons can be submitted for review.
- Sales are shown in a dashboard.
- Earnings are paid each month.

Edge case: An update breaks an add-on that people have paid for.

Related: story 84, story 49.

## Story 86

As a small business owner, I want suggestions for how to price my products, so that I earn more from each sale.

Acceptance criteria:

- Prices are compared with past sales.
- A suggested price is shown.
- The expected effect is explained.

Edge case: A product has been sold only once.

Related: story 46, story 71.

## Story 87

As a small business owner, I want to send email campaigns to my customers, so that they come back and buy again.

Acceptance criteria:

- A campaign can be written from a template.
- Customers can be selected by past purchases.
- Opens and clicks are counted.

Edge case: A customer has opted out of marketing.

Related: story 65, story 43.

## Story 88

As a small business owner, I want business insurance offers based on my payouts, so that I am covered as I grow.

Acceptance criteria:

- Offers are shown once a quarter.
- The reason for each offer is explained.
- Offers can be hidden.

Edge case: My business is of a kind no insurer covers.

Related: story 61, story 46.

## Story 89

As a small business owner, I want to set yearly goals and track them, so that I stay motivated.

Acceptance criteria:

- A goal has an amount and a date.
- Progress is shown on the dashboard.
- A message is sent when a goal is reached.

Edge case: The goal is reached in the first week.

Related: story 46, story 80.

## Story 90

As a small business owner, I want to see the carbon footprint of my sales, so that I can report it to my customers.

Acceptance criteria:

- An estimate is shown for each month.
- The method is explained.
- The figure can be exported.

Edge case: A sale has no shipping information.

Related: story 35, story 72.

## Story 91

As a small business owner, I want to accept payment in cryptocurrency, so that I can reach new customers.

Acceptance criteria:

- A wallet can be connected.
- The value is shown in my currency.
- Changes in value are recorded.

Edge case: The value falls between the sale and the payout.

Related: story 10, story 72.

## Story 92

As a small business owner, I want a smart speaker to read out my daily payouts, so that I can listen while I work.

Acceptance criteria:

- The total for the day is read out.
- A voice code is required.
- The feature can be switched off.

Edge case: Someone else in the room asks for the total.

Related: story 63, story 24.

## Story 93

As a small business owner, I want a community forum inside Settle, so that I can learn from other owners.

Acceptance criteria:

- Members can post questions.
- Useful answers can be marked.
- Posts can be reported.

Edge case: A post contains private financial details.

Related: story 60, story 81.

## Story 94

As a small business owner, I want my business valuation to be estimated, so that I know what it might sell for.

Acceptance criteria:

- The estimate uses the last 12 months of payouts.
- A range is shown.
- The assumptions are listed.

Edge case: The business is less than a year old.

Related: story 46, story 12.

## Story 95

As a small business owner, I want help with applying for grants, so that I can find money to expand.

Acceptance criteria:

- Grants are listed by region.
- My data fills in the application.
- Deadlines are shown.

Edge case: A grant closes while I am applying.

Related: story 61, story 89.

## Story 96

As a small business owner, I want to book meetings with customers from an invoice, so that we can talk about problems early.

Acceptance criteria:

- An invoice has a meeting action.
- My calendar is connected.
- A reminder is sent.

Edge case: The customer is in a different time zone.

Related: story 59, story 73.

## Story 97

As a small business owner, I want contracts to be created and signed in Settle, so that the whole sale is in one place.

Acceptance criteria:

- A contract can be created from a template.
- Both sides can sign online.
- The signed copy is stored.

Edge case: One side signs an older version.

Related: story 56, story 73.

## Story 98

As an administrator, I want to keep staff schedules next to payout data, so that I can plan shifts for busy days.

Acceptance criteria:

- Shifts can be added for each person.
- Busy days are highlighted.
- A schedule can be printed.

Edge case: Two people swap a shift at the last minute.

Related: story 69, story 35.

## Story 99

As a small business owner, I want a yearly summary video of my payouts, so that I can celebrate with my team.

Acceptance criteria:

- A video is created each January.
- The figures can be hidden.
- The video can be downloaded.

Edge case: The account was opened in December.

Related: story 64, story 89.

## Story 100

As a small business owner, I want Settle to suggest new products for me to sell, so that my business keeps growing.

Acceptance criteria:

- Suggestions are based on past sales.
- Each one shows the expected demand.
- A suggestion can be dismissed.

Edge case: Every suggestion has been dismissed.

Related: story 86, story 71.
