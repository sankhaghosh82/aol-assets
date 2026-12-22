# Commodity QIS: the podcast companion (Volume C8, Chapter 1)

Host and desk expert. Transcript with numerals; audio spells numbers out.


## Opening

**Host:** Welcome. This is the companion conversation to the commodity QIS primer, Volume C8, Chapter One, on quantitative investment strategies and trend-following CTAs. I'm your host, and with me is someone who has built and traded systematic commodity strategies on a bank QIS desk and at a managed-futures firm. Here's the question for the next few hours: where do systematic commodity returns actually come from, and how do the people who design them think?

**Expert:** Thanks. Start with one picture. Every return a commodity strategy earns is a payment from somebody. Producers pay to hedge, so carry exists. Consumers pay for prompt metal when stocks are tight, so the curve backwardates. Investors under-react and then over-react, so trends persist. Option buyers pay for insurance, so implied volatility sits above realised. And index money rolls on the same days every month, so someone gets paid to stand on the other side. A good quant names the payer before trusting the backtest. Then the craft is design: the signal, the scaling to risk, the caps, and the costs.

**Host:** We'll follow the primer's parts in order, from the foundations and first principles through carry, momentum, value and volatility, the mathematics of signals, ten algorithms step by step, portfolio construction and research science, a long deep dive on CTAs and how to evaluate them, the bank book with three trade dossiers and the crises, and stop for worked numbers and a memory aid at the end of every topic. Performance readings are as of late November 2026, and the trades are fictional but sized like real ones.


## §1 What a commodity QIS is and who pays

**Host:** Part A is the foundations: what a commodity QIS index is, how every index return splits into spot, roll and collateral, who pays each risk premium, and how the predictable index roll became a trading opportunity in its own right.

**Host:** Next, what a commodity qis index is. A quantitative investment strategy is a rulebook that turns a premium into daily positions, published as an index and sold as a swap or note. Why does that matter on a desk?

**Expert:** A commodity QIS is a recipe written in advance. It says which futures to hold, how much, when to roll and when to rebalance, with no discretion. The bank publishes the level every day, the client takes the return through a swap, and the bank hedges by trading exactly what the recipe says. Because the rules are fixed, the client can audit them; because the hedge follows the rules, the bank earns fees rather than taking a view. Every commodity index return, from the plain Bloomberg Commodity Index to a long-short carry index, splits into three pieces: the change in spot price, the roll yield from moving along the curve, and interest on the collateral.

**Host:** What else should I hold on to?

**Expert:** Excess versus total return: a swap pays the excess return because the client keeps its own cash; a fund reports total return because it holds the collateral in bills. Mixing them up is the most common fact-sheet error. Rulebook discipline: every judgement call (contract choice, holidays, market disruption, a negative price) must be written down, because the bank will be hedging to it and the client will be paid on it. Why banks like it: fee income without directional risk, the client gets transparency and liquidity, and the same platform serves pensions, insurers and private banks.

**Host:** The numbers to remember here: 6th–10th business day, Bloomberg Commodity Index roll period each month, according to Bloomberg Commodity Index fact sheet; 5th–9th business day, S&P GSCI roll, 20% a day, according to S&P GSCI methodology; 29.44%, energy weight in the Bloomberg Commodity Index, 2026, according to Bloomberg 2026 target weights.

**Host:** Let's put real numbers on it. Same flat price, two curves.

**Expert:** Backwardation: spot unchanged over a year, curve backwardated by 10%, bills at 4%, fee 0.5%. Excess return = 0 + 10% − 0.5% = 9.5%; total return = 13.5%. Contango: spot unchanged, contango of 15% a year. Excess return = 0 − 15% − 0.5% = −15.5%; total return = −11.5%. A 25-point difference with the same spot price: for a commodity index, the curve is often the return. Illustrative.

**Host:** So the memory aid: Recipe, level, wrapper, hedge. If a strategy cannot be written as a recipe, it is not a QIS.

**Host:** Let's move to where commodity risk premia come from. Every durable premium has a payer who is happy to pay it. Name the payer before you trust the backtest. What is going on underneath?

**Expert:** Futures are a zero-sum contract between two sides, so a strategy earns money only if someone else systematically accepts a lower return. Keynes and Hicks argued that producers hedge more than consumers, so they sell futures below the expected spot price and pay speculators for insurance: normal backwardation. The theory of storage says that when inventories are low, holding the physical commodity has a convenience yield, so the curve slopes down and longs earn the roll. Later work found a third payer: impatient speculators who demand liquidity and pay those who supply it. Finally, behaviour matters: information diffuses slowly and investors under-react, so prices trend. Each strategy family maps to one or more of these payers.

**Host:** Any finer points?

**Expert:** Spot premia and term premia: Szymanowska and co-authors split returns into a premium for holding the commodity (spot) and a premium for curve changes (term). Sorting on basis, momentum, volatility or hedging pressure gives spot premia of 5–14% a year and term premia of 1–3%. Hedging pressure is contested: Gorton, Hayashi and Rouwenhorst reject the hedging-pressure hypothesis once inventories are controlled for; Kang, Rouwenhorst and Tang reconcile the two by separating fast speculator trades from slow hedger demand. The test: if the payer disappears (for example, hedgers stop hedging, or index investors stop rolling on fixed days), the premium should shrink. That is how you tell a premium from a data-mined pattern.

**Host:** The numbers to remember here: 1959–2004, fully collateralised commodity futures matched equity Sharpe ratios and were negatively correlated with stocks and bonds, according to Gorton and Rouwenhorst, Facts and Fantasies about Commodity Futures; 31 futures, 1969–2006, convenience yield falls non-linearly as inventories rise, according to Gorton, Hayashi and Rouwenhorst, Fundamentals of Commodity Futures Returns; opposite signs, speculators’ short-term liquidity demand and hedgers’ long-term insurance demand predict returns in opposite directions, according to Kang, Rouwenhorst and Tang, A Tale of Two Premiums.

**Host:** So the memory aid: Hedgers, holders, hurriers, herds. Hedgers pay for insurance, holders of stock earn convenience, hurried traders pay for liquidity, herds create trends.


## §2 Index beta and the roll

**Host:** Now index beta, the roll and its footprint. Plain commodity indices roll billions of dollars on known days. That makes the roll a return driver and a target. Walk me through it.

**Expert:** A long-only commodity index holds front-month futures and must roll them before delivery. Because the schedule is public, everyone knows that index money will sell the expiring contract and buy the next one over a five-day window. Traders who sell the spread before the window and buy it back during it collect the price pressure the index creates. Mou studied the S&P GSCI roll from 2000 to 2010 and found that front-running strategies earned Sharpe ratios as high as 4.39, while index investors gave up about 3.6% a year. The response from index providers was to spread rolls out, roll earlier, roll to deferred contracts or let the curve decide.

**Host:** And the details a practitioner adds?

**Expert:** The roll yield is not free money: in contango a front-month index buys expensive futures and lets them converge down to spot. Across 2006–2015 that cost oil investors heavily, and it is why enhanced-roll indices exist. What the hedging desk sees: the bank that sells a BCOM swap rolls its hedge on the same days as everyone else. Many banks therefore offer a "roll-shifted" version that rolls a few days early, and price the difference. Footprint rule of thumb: compare the roll volume of tracked money with the average daily volume in the calendar spread; above a few per cent, expect visible pressure.

**Host:** The numbers to remember here: 4.39, Sharpe ratio of roll front-running strategies, 2000 to March 2010, according to Mou, Front-Running the Goldman Roll; 3.6% a year, return index investors forwent to the roll price impact, according to Mou, Front-Running the Goldman Roll; 2008, CFTC staff report surveyed swap dealers and index traders after the commodity boom, according to CFTC staff report on swap dealers and index traders, 2008.

**Host:** So the memory aid: A known flow is a free lunch for someone else. Never publish a date you cannot afford to be front-run on.

**Host:** Which brings us to enhanced, optimised and deferred roll. The first generation of commodity QIS did not change what you own, only where on the curve you own it. How should someone new picture that?

**Expert:** If a curve is in contango, the front month falls towards spot fastest, so holding a later contract loses less. If it is in backwardation, the front month rises towards spot fastest, so holding it earns most. An optimised-roll index picks, each month, the contract with the best annualised roll yield, subject to liquidity rules. A deferred index simply holds further out all the time. Both reduce the cost of contango and smooth the index, at the price of a slightly lower beta to spot shocks. Bloomberg Roll Select, which rolls into the contract with the most backwardation or least contango, is the public template; nearly every bank runs its own.

**Host:** What would you add from the desk?

**Expert:** The arithmetic: annualised roll yield between contracts i and j is (Fi − Fj) / Fj times 12 divided by the months between them. The optimiser compares this across the curve after subtracting expected trading cost. Watch the liquidity constraint: rulebooks limit the choice to contracts with open interest above a threshold; otherwise the bank cannot hedge at the index price. From enhanced beta to carry: rank commodities instead of contracts by the same roll measure, go long the best and short the worst, and the enhanced-roll index becomes a carry strategy (C.3).

**Host:** The numbers to remember here: most backwardation or least contango, Bloomberg Roll Select contract choice rule, according to Bloomberg Roll Select Commodity Index; about 1–3% a year, typical historical improvement over front-month indices in contango periods (illustrative range from the primer).

**Host:** So the memory aid: Same commodity, better seat. Enhanced roll changes the seat, not the show.


## §3 Pricing a future and the theory of storage

**Host:** Part B builds everything from first principles: how a future is priced from nothing, the competitive storage model, who pays the premium in the hedging-pressure equilibrium, models of the whole curve from Schwartz to Schwartz and Smith, how much skill a strategy needs, and why premia survive at all.

**Host:** Which brings us to pricing a future from nothing: no-arbitrage and the risk premium. A future is priced by what it costs to hold the physical today, but it earns the gap between that price and what the market expects. Two different questions, two different answers. How should someone new picture that?

**Expert:** Two ideas get confused in every commodity discussion. The first is the no-arbitrage price: if you can buy oil today, store it and finance it, the future can never trade above spot plus interest plus storage, because traders would buy spot, store it and sell the future. It can trade below, because holders of physical stock value having it now (the convenience yield) and will not lend it out cheaply. That gives F = S e^{(r + u − y)T}. The second idea is the risk premium: the future is also a forecast, F = E[S_T] − premium. A long futures position earns, on average, exactly that premium. Carry tells you the shape of the curve; the premium tells you what you are paid for. The QIS researcher needs both: carry is observable, the premium is not, and every carry strategy is a bet that the observable carry is a good estimate of the unobservable premium.

**Host:** Build it up from first principles for me.

**Expert:** cash-and-carry upper bound. Buy spot, store at cost u and finance at r, sell the future. If F were higher this would lock in a riskless profit, so traders would do it until the gap closed. add the convenience yield. Holders of physical stock earn a yield y from having it now (keeping a refinery running, meeting a sale). It is the plug that reconciles observed prices with the bound. implied convenience yield. Everything on the right is observable, so y can be backed out every day. A rising y means scarcity. futures as a forecast. The risk premium π is what a long futures holder earns on average: positive when hedgers are net short (normal backwardation). the return identity. Over a month, a futures position earns the spot change plus the change in the basis. Carry is the expected second term if spot stays put.

**Host:** What would you add from the desk?

**Expert:** Why it works: the no-arbitrage bound is enforced by physical traders with tanks and warehouses. When a curve reaches full carry, someone fills a tank, so contango has a ceiling. There is no floor on backwardation, because you cannot borrow a barrel that does not exist. That asymmetry is the root of commodity skew. Intuition for the premium: a producer selling forward is buying insurance against a price fall. If speculators are scarce, they charge for it: the future sits below expected spot and longs earn the gap as it converges. That is Keynes’s normal backwardation. The identity every researcher must know: futures return = spot return + roll yield, exactly, only if you define roll yield as the change in the basis. Carry predicts the second term; momentum and value mostly predict the first. Pitfall: "the curve is in contango, so the market expects prices to rise" is wrong. Contango mostly reflects interest and storage costs. A curve is an expectation only after you subtract the risk premium, which you do not know.

**Host:** The numbers to remember here: 1939, Kaldor introduced convenience yield to explain why stocks are held in backwardation, according to Kaldor, Speculation and Economic Stability, REStud 1939; 1949, Working: the price of storage can be negative when stocks are scarce, according to Working, The Theory of Price of Storage, AER 1949; 1965, Samuelson: properly anticipated futures prices fluctuate randomly, and their volatility rises as delivery approaches, according to Samuelson, Proof That Properly Anticipated Prices Fluctuate Randomly, 1965.

**Host:** Let's put real numbers on it. Implied convenience yield for Brent, December 2026.

**Expert:** Brent spot (Dated) $86.10, twelve-month future $73.40, dollar financing 4.0%, storage 3% of value a year. Illustrative, consistent with the steep backwardation in Volume V. ln(73.40 ÷ 86.10) = −0.1596, so the curve slope is −16.0% a year. y = r + u − slope = 4.0% + 3.0% + 16.0% = 23.0% a year. Holding a prompt barrel is worth 23% a year to the market: a scarcity signal. If the curve were at full carry (y = 0) the twelve-month future would be 86.10 × e^0.07 = $92.34, almost $19 above the actual price. That gap is the convenience yield in dollars.

**Host:** So the memory aid: Carry is the shape, premium is the pay. The curve tells you where the future will roll; the premium is what you earn for bearing the risk.

**Host:** Turning to the theory of storage, built properly. Storage is a call option on scarcity. When stocks are high it is worthless; when they run out, it pays without limit. That one fact explains backwardation, skew and why carry crashes. Where do people get this wrong?

**Expert:** Imagine a grain market with random harvests and competitive storers. In a good year, storers buy cheap grain and carry it forward; that demand stops the price falling too far, and the curve sits at full carry. In a bad year, storers sell their stock to meet demand; once stocks hit zero, nobody can carry grain from the future to the present, and the price must rise until demand is rationed. Deaton and Laroque wrote this down as a competitive storage model: the price is a smooth function of available supply while stocks are positive, and jumps up when they run out. Three consequences follow. First, prices are positively skewed: rare spikes, long flat periods. Second, the curve backwardates only in shortage, and then without limit. Third, the convenience yield behaves like the payoff of a call option on scarcity, so it rises non-linearly as inventories fall, exactly what Gorton, Hayashi and Rouwenhorst find in 31 commodities.

**Host:** Take me through the derivation, one line at a time.

**Expert:** available supply. Availability x is last period’s stock (after spoilage δ) plus a random harvest z. the storer’s arbitrage. If storing is profitable, storers buy until it is not. If the inequality is strict, nobody stores and stocks are zero. the price function. The price is the higher of the demand price with no storage and the discounted value of carrying stock. This is the Deaton–Laroque equilibrium. convenience yield as an option. Heuristic: the benefit of holding stock behaves like a call on scarcity with strike x*. It is near zero when supply is ample and rises steeply as x falls. why prices are skewed. Storage cuts off the left tail (storers buy when cheap) but cannot cut off the right tail (no stock to sell). Positive skew in spot means negative skew for carry trades that short the spike.

**Host:** What else should I hold on to?

**Expert:** Why it works: carry earns money because storage is an option. The market pays the holder of stock a convenience yield in shortages; a long futures position in a backwardated market collects part of that payment as the future rolls up to spot. The Samuelson effect falls out: near-dated contracts respond to today’s shocks; far-dated contracts are anchored by long-run supply. Front volatility is therefore higher than back volatility, more so when stocks are low. Why carry crashes: a steep backwardation is a bet that the shortage persists. When supply returns (a harvest, a resumed pipeline, an OPEC increase), the front collapses towards the back, and every carry long loses at once. That is the negative skew in carry returns. Research use: inventory data (EIA stocks, LME warehouse stocks, USDA stocks-to-use) is the fundamental cousin of carry. Sorting on inventory surprise gives a signal that is related to, but not identical with, the curve.

**Host:** The numbers to remember here: stock-outs, competitive storage produces long flat periods and occasional price spikes, according to Deaton and Laroque, On the Behaviour of Commodity Prices, REStud 1992; serial correlation, speculative storage raises price autocorrelation, but not to the levels seen in data, according to Deaton and Laroque, Competitive Storage and Commodity Price Dynamics, JPE 1996; non-linear, convenience yield falls steeply as inventories rise from low levels, according to Gorton, Hayashi and Rouwenhorst, Fundamentals of Commodity Futures Returns.

**Host:** So the memory aid: Storage can carry grain forward, never back. No stock, no arbitrage, no ceiling on the spread.


## §4 Who pays the premium and models of the whole curve

**Host:** On to who pays the premium: the hedging-pressure equilibrium. A risk premium is a price for scarce risk-bearing capacity. Write down a market with hedgers and limited speculators, and the premium appears. What does a professional actually watch here?

**Expert:** Write the simplest possible futures market. Producers want to sell H contracts to hedge. Speculators are willing to take the other side, but each one dislikes risk: a speculator holds q = π/(γσ²) contracts, where π is the expected profit per contract, σ² the variance and γ risk aversion. With N speculators the market clears when N q = H, so π = γσ²H/N. Every term has an intuition. The premium rises with hedging demand (H), with volatility (σ²), with how scared speculators are (γ), and falls as more capital arrives (N). That one line explains why commodity premia were large in the 1970s and 1980s, why they shrank as index and CTA money arrived in the 2000s, why they widen after crises when speculative capital retreats, and why the sign flips when consumers hedge more than producers. Hirshleifer, Bessembinder, and de Roon, Nijman and Veld all test versions of this model.

**Host:** Can you derive that for me without the algebra getting in the way?

**Expert:** speculator’s objective. Mean-variance: expected profit q π minus a penalty for variance. γ is risk aversion. optimal holding. Set the derivative to zero. Each speculator holds more when the premium is larger, less when risk or fear is higher. market clearing. Speculators in aggregate must take the other side of hedgers’ net position H. the premium. Solve. The premium is the price of risk-bearing capacity. as a Sharpe ratio. Per unit of risk, the strategy pays more when markets are volatile and capital is scarce.

**Host:** Any finer points?

**Expert:** Why it works: the premium is not a market inefficiency; it is a fair price for insurance. That is why it can persist for a century: it disappears only if speculative capital becomes unlimited, which never happens in bad times. Intuition for timing: π rises exactly when speculators are hurt (γ up, N down). A carry or hedging-pressure strategy therefore earns the most after it has just lost, which is painful to hold but is the source of the return. The crowding test: if N doubles because QIS assets double, the model says the premium halves. Check capacity this way before sizing a new index. Sign flips: when consumers hedge more (airlines buying jet fuel, mills buying wheat), H is negative and the premium accrues to shorts. Hedging-pressure signals from the CFTC Commitments of Traders report try to measure H directly.

**Host:** The numbers to remember here: general equilibrium, hedging pressure moves futures prices when participation is limited, according to Hirshleifer, Hedging Pressure and Futures Price Movements in a General Equilibrium Model, Econometrica 1990; non-market risk, futures returns depend on net hedging positions, not only on systematic risk, according to Bessembinder, Systematic Risk, Hedging Pressure, and Risk Premiums in Futures Markets, RFS 1992; hedging pressure, net hedger positions predict futures returns across 20 markets, according to de Roon, Nijman and Veld, Hedging Pressure Effects in Futures Markets, JF 2000.

**Host:** Let's put real numbers on it. How big is the premium?.

**Expert:** Hedgers are net short H = 200,000 Brent contracts. Speculators: N = 400 funds, each with risk aversion γ = 2 × 10⁻⁶ per dollar. Contract variance σ² = ($30,000)² a year (100% of a $84,800 contract at about 35% volatility). Illustrative. π = γ σ² H / N = 2 × 10⁻⁶ × 9 × 10⁸ × 200,000 ÷ 400 = $900 per contract a year, about 1.1% of contract value. Halve speculative capital (N = 200) after a crisis: π doubles to $1,800, 2.1% a year. Double it (N = 800) during an index boom: π falls to $450.

**Host:** So the memory aid: Premium = fear × risk × hedging ÷ capital. π = γ σ² H / N.

**Host:** Now for models of the whole curve: schwartz, gibson–schwartz and schwartz–smith. A good commodity model explains two facts at once: prices mean-revert in the short run, and long-dated futures move far less than the front. Two factors are enough. Give me the mechanics.

**Expert:** Equity models treat price as a random walk. Commodity prices are different: a hurricane or a pipeline outage lifts the front sharply, but the shock fades as supply responds, while long-dated prices barely move. Schwartz (1997) captured this with a mean-reverting log spot price. Gibson and Schwartz (1990) added a stochastic convenience yield. Schwartz and Smith (2000) found the most intuitive version: the log spot price is the sum of a short-term deviation χ that mean-reverts at speed κ, and a long-term equilibrium level ξ that follows a random walk with drift. Futures prices then have a closed form. The front contract carries both factors; far contracts carry only ξ, so volatility falls with maturity. The two factors are estimated each day from the whole curve with a Kalman filter. This is the model under every serious curve trade, every commodity option book and many carry signals: "χ is high" is a precise way of saying "the front is rich relative to equilibrium".

**Host:** Where does the formula come from?

**Expert:** decompose the log price. Spot is a short-term deviation χ plus a long-term equilibrium ξ. dynamics. χ is an Ornstein–Uhlenbeck process pulled to zero at speed κ; ξ is a random walk with drift. The shocks have correlation ρ. futures price. Under the risk-neutral measure the expected deviation decays at e^{−κτ}; A(τ) collects drift, risk premia and a variance correction. volatility by maturity. Front contracts carry both factors; far contracts converge to σ_ξ. This is the Samuelson effect in one line. half-life of a shock. With κ = 1.5 a year, half of a short-term dislocation disappears in about 5.5 months.

**Host:** And the details a practitioner adds?

**Expert:** Why it matters for QIS: carry is a noisy estimate of χ. The model separates temporary dislocations (trade them) from shifts in the equilibrium level (respect them). A curve can be steeply backwardated because χ is high (shortage that will fade) or because the market expects ξ to fall (a long-term surplus). Intuition for the Samuelson effect: a shock to χ decays at e^{−κT}. With κ = 1.5 a year, a shock moves a three-month future by 69% of its size, a one-year future by 22% and a three-year future by 1%. Hedging use: a refiner hedging a five-year exposure with front-month futures is exposed to χ it does not have. The model gives the right hedge ratio for each maturity. Estimation: the Kalman filter treats χ and ξ as hidden states and each day’s futures prices as noisy measurements, updating the states as new prices arrive. The same filter reappears in trend estimation (Q.3).

**Host:** The numbers to remember here: mean reversion, strong mean reversion in commodity prices has major implications for valuation and hedging, according to Schwartz, The Stochastic Behavior of Commodity Prices, JF 1997; two factors, short-term deviations and long-term equilibrium, estimated with a Kalman filter, according to Schwartz and Smith, Short-Term Variations and Long-Term Dynamics in Commodity Prices, Management Science 2000; stochastic convenience yield, a two-factor model of oil prices and convenience yield, according to Gibson and Schwartz, Stochastic Convenience Yield and the Pricing of Oil Contingent Claims, JF 1990.

**Host:** So the memory aid: Short-term fades, long-term wanders. χ mean-reverts, ξ drifts, and the curve is their sum.


## §5 Breadth, skill and why premia survive

**Host:** Then there is how much skill is needed: the fundamental law and breadth. A signal that is right 52% of the time can make a great strategy, if it is applied to enough independent bets. Commodities give fewer independent bets than people think. Unpack that for me.

**Expert:** Grinold’s fundamental law says the risk-adjusted return of an active strategy is roughly its skill per bet times the square root of the number of independent bets: IR ≈ IC × √BR. A carry signal with an information coefficient of 0.05 (a correlation of 5% between forecast and next-month return) looks useless on one market. Applied to 25 markets every month it gives 300 bets a year and an IR of about 0.87, if the bets are independent. They are not: crude, Brent, heating oil and gasoline are one bet in a supply shock, and the grains move together on weather. With an average correlation of 0.3 across 25 markets, effective breadth falls from 25 to about 3 independent bets per month, and the IR falls to around 0.3. That arithmetic explains three industry facts: why commodity QIS blends several signals (adds breadth), why CTAs trade 100+ markets across asset classes (adds breadth), and why sector-neutral construction helps (removes the common factor that eats breadth).

**Host:** Build it up from first principles for me.

**Expert:** one bet. For a single standardised bet the expected return per unit of risk is the correlation between forecast and outcome. many independent bets. Independent bets add their means linearly and their variances linearly, so the ratio grows with the square root of the number of bets. correlated bets. With average pairwise correlation ρ, N correlated bets are worth N_eff independent ones. per year. Monthly rebalancing of 25 markets at ρ = 0.3: 25 ÷ 8.2 = 3.05 independent bets a month, 36.6 a year. with constraints. The transfer coefficient TC (between 0 and 1) measures how much of the signal survives constraints and costs.

**Host:** What would you add from the desk?

**Expert:** Why it works: each bet is a coin weighted slightly in your favour. One coin is noise; many independent coins are a business. The law tells you to look for independence before looking for a better forecast. Intuition for the correlation tax: if every market moved together, 25 markets would be one bet. The formula N ÷ (1 + (N − 1)ρ) is the number of truly separate bets hidden inside N correlated ones. How a desk uses it: before adding a market, ask how much it raises effective breadth. Adding cocoa to a book of energy markets adds far more than adding a fourth oil contract. Pitfall: the law assumes the IC is stable and the bets are sized well. Constraints such as long-only rules, position caps and costs reduce the transfer coefficient, and the realised IR is IC × TC × √BR.

**Host:** The numbers to remember here: IR = IC × √breadth, the fundamental law of active management, according to Grinold, The Fundamental Law of Active Management, JPM 1989; t ≈ 5 since 1960, trend excess returns across four asset classes; about 10 since 1800, according to Lempérière, Deremble, Seager, Potters and Bouchaud, Two Centuries of Trend Following, 2014.

**Host:** So the memory aid: Skill times square root of bets, after the correlation tax.

**Host:** Next, why premia survive: risk, behaviour and limits to arbitrage. A backtest is only worth trading if you can say why the money is still there. Three answers: it is compensation for pain, it comes from human error, or it is too costly or risky to arbitrage away. Why does that matter on a desk?

**Expert:** Every strategy in this chapter has been published, and many are in bank indices. Why have they not been arbitraged away? There are three families of explanation. Risk-based: the strategy loses at the worst times, so investors rationally demand a premium. Carry crashes in recessions and when shortages end; short volatility loses in spikes; these are negative-skew strategies, and the premium is payment for that skew. Behavioural: people under-react to slow news, then over-extrapolate, which creates trends (momentum) and later reversals (value). Institutional or limits to arbitrage: index funds must roll on fixed days, hedgers must hedge regardless of price, and capital that could correct mispricing is limited by leverage, drawdown limits and career risk. A professional classifies every strategy by which explanation applies, because that tells you when it will fail (risk-based premia fail in crises), whether it can decay (behavioural ones can, as investors learn), and how much capacity it has (institutional ones are limited by the size of the forced flow).

**Host:** Take me through the derivation, one line at a time.

**Expert:** the pricing kernel. In any arbitrage-free market an excess return is priced by its covariance with marginal utility m. Assets that lose when m is high (bad times) must offer a higher average return. skew as a priced risk. Investors dislike negative skew. A strategy with negative skew (carry, short volatility) must pay a premium; a positive-skew strategy (trend) can have a lower mean and still be held. limits to arbitrage. Arbitrage capital stops when the expected gain no longer covers trading costs and the risk that noise traders push the price further away. flow premia and crowding. Known flows pay until enough traders front-run them; the premium decays towards their marginal cost.

**Host:** What else should I hold on to?

**Expert:** Why risk premia persist: they pay for losses in bad states of the world, when a pound lost hurts more. A rational investor will not arbitrage them away, because doing so means taking the same pain. Why behavioural premia persist: arbitrageurs face noise-trader risk. A mispricing can widen before it closes, and capital with drawdown limits is forced out at the worst moment. Why institutional premia shrink: a known flow attracts front-runners until their profit equals their cost. The GSCI roll premium shrank this way after 2010, exactly as P.3 would predict. How to use the classification: blend strategies with different explanations. Carry (risk, negative skew) and trend (behaviour, positive skew) have different failure states, which is why their blend has a better drawdown profile than either.

**Host:** The numbers to remember here: crash risk, carry trades have negative skew and unwind when funding liquidity dries up, according to Brunnermeier, Nagel and Pedersen, Carry Trades and Currency Crashes, NBER 2008; momentum crashes, momentum suffers infrequent, persistent strings of large losses after market rebounds, according to Daniel and Moskowitz, Momentum Crashes, JFE 2016; skewness factor, long most negatively skewed, short most positively skewed commodities earns a premium, according to Fernandez-Perez, Frijns, Fuertes and Miffre, The Skewness of Commodity Futures Returns, JBF 2018.

**Host:** So the memory aid: Pain, error or friction. Name which one pays you before you size the trade.


## §6 Carry: measurement and drivers

**Host:** Part C is carry and the curve: how to measure carry, the theory of storage that drives it, the design choices in a carry strategy, and curve signals such as basis-momentum.

**Host:** Turning to carry: definition and measurement. Carry is what you earn if nothing happens: the return from the futures rolling up or down the curve to spot. Where do people get this wrong?

**Expert:** Koijen, Moskowitz, Pedersen and Vrugt define carry for any asset as the return you would earn if prices did not change. For a commodity future, that is the gap between the spot (or near) price and the future price, scaled to a year. In backwardation the future is below spot, so a long earns positive carry as the future converges up; in contango a long loses. Because commodities have seasonal curves (natural gas is dear in winter, gasoline in summer), raw carry from the front two contracts can be mostly seasonality. Practitioners therefore measure carry over a full year, or compare with the same months last year, to strip the seasonal shape out.

**Host:** What else should I hold on to?

**Expert:** Sign convention: positive carry means backwardation for a long. A carry strategy goes long positive carry and short negative carry, either per asset (time series) or by rank (cross-section). Collateral is separate: the Treasury bill rate is earned on the collateral whatever the curve does, so it does not enter commodity carry. Carry is an expectation, not a promise: if spot falls by more than the backwardation, the long still loses. Carry is the expected return under a random-walk spot, which is why it predicts but does not guarantee.

**Host:** The numbers to remember here: all asset classes, carry predicts returns in both the cross-section and the time series, according to Koijen, Moskowitz, Pedersen and Vrugt, Carry, JFE 2018; seasonality, commodity carry must be adjusted for seasonal curve shapes, according to Carry (working paper PDF).

**Host:** Let's put real numbers on it. Carry for gold and natural gas.

**Expert:** Gold: front contract $3,540, contract two months later $3,565. Carry = (3,540 − 3,565) ÷ 3,565 × 12 ÷ 2 = −4.2% a year, close to dollar financing: gold carry is a rate, not a scarcity signal. Natural gas: January $4.20, February $3.90. Front carry = 0.30 ÷ 3.90 × 12 = +92% a year, almost all winter seasonality. Twelve-month carry instead: January 2027 $4.20 against January 2028 $3.80 gives (4.20 − 3.80) ÷ 3.80 = +10.5%. That is the number to rank. Illustrative prices.

**Host:** So the memory aid: Carry is the return of a still world. If the price stands still, carry is what you make.

**Host:** On to what drives carry. Carry is high when stocks are scarce, hedgers are short and money is cheap. Inventories are the master variable. What does a professional actually watch here?

**Expert:** Start from the cost of carry: a future should equal spot plus financing and storage, minus the convenience yield of holding the physical. When stocks are plentiful, convenience yield is small, so futures sit above spot (contango) by up to full carry. When stocks are scarce, users pay up for prompt material, convenience yield soars, and the curve backwardates without limit. Gorton, Hayashi and Rouwenhorst showed with 31 commodities that this relationship is non-linear: carry tells you about inventories, and low inventories predict higher risk premia. On top of storage sit hedging pressure (producers short, consumers long), interest rates (higher rates steepen contango) and seasonality (harvests, heating and driving seasons).

**Host:** Any finer points?

**Expert:** The economic risk: carry earns most in tight markets that can loosen suddenly. When a recession hits, demand falls, inventories build, backwardation collapses and spot falls at the same time. That is why carry crashes cluster in 2008-style downturns. Carry and momentum share a cause: low inventories cause both backwardation and rising prices, which is why carry and momentum are positively correlated in commodities (unlike in currencies). A desk check: if carry is high but inventories are rising, the curve is about to flatten. Watch inventory reports (EIA, LME, USDA) as the carry early-warning system.

**Host:** The numbers to remember here: non-linear, convenience yield decreases with inventories, steeply when stocks are low, according to Gorton, Hayashi and Rouwenhorst, Fundamentals of Commodity Futures Returns; equity volatility, innovations in global equity volatility price carry portfolios, according to Bakshi, Gao and Rossi, Management Science 2019; recessions, carry downturns coincide with global recessions and liquidity crises, according to Koijen, Moskowitz, Pedersen and Vrugt, Carry, JFE 2018.

**Host:** So the memory aid: Scarce stock, steep slope, strong carry. Full tanks mean contango, empty tanks mean backwardation.


## §7 Carry design, curve and basis-momentum

**Host:** Now for designing a carry strategy. Five design choices separate a robust carry index from a backtest: signal, cross-section or time series, weighting, curve point and risk control. Give me the mechanics.

**Expert:** The textbook carry strategy ranks commodities each month by carry, buys the most backwardated third and sells the most contangoed third, with each position scaled to the same volatility. That cross-sectional version is market-neutral: it earns the spread between scarce and plentiful commodities and is largely independent of the commodity cycle. The time-series version goes long every commodity in backwardation and short every one in contango; it carries market beta and works best when the whole complex trends together. Baz, Granger, Harvey, Le Roux and Rattray of Man Group compared both versions across asset classes and found the right choice depends on how much of predictability comes from the common factor.

**Host:** And the details a practitioner adds?

**Expert:** Sector neutrality: without caps, carry baskets load on one sector at a time (all energy long in 2026, for example). Ranking within sectors and then across them keeps the bet about scarcity, not about oil. Calendar-spread carry: long the second month and short the first in contango (or the reverse) keeps the curve exposure but removes most spot beta; it is the purest carry trade but has small, crowded returns. Carry downturns: expect sharp losses when backwardation collapses in recessions. Many bank rulebooks add a filter (for example, cut exposure when the cross-sectional carry spread narrows sharply or volatility jumps).

**Host:** The numbers to remember here: 5–14% a year, spot premia from basis sorts; a single basis high-minus-low factor explains the cross-section of spot premia, according to Szymanowska et al., An Anatomy of Commodity Futures Risk Premia, JF 2014; time series versus cross-section, carry, momentum and value compared in both forms, according to Baz, Granger, Harvey, Le Roux and Rattray, Dissecting Investment Strategies.

**Host:** Let's put real numbers on it. Ranking a five-commodity carry book.

**Expert:** Seasonally adjusted carry: Brent +12%, copper +3%, gold −4%, corn −6%, natural gas −8%. Long the top two, short the bottom two, gold flat. Volatilities: Brent 40%, copper 22%, corn 25%, gas 60%. Inverse-volatility weights for a 2.5% risk budget each: Brent 6.3%, copper 11.4%, corn 10.0%, gas 4.2% of capital in notional. The book is long scarcity (Brent, copper) and short plenty (corn, gas), with each leg carrying the same risk. Illustrative.

**Host:** So the memory aid: Rank, weight, roll, cap. Carry design in four words.

**Host:** Then there is curve strategies and basis-momentum. The term structure carries more than a slope. Its curvature and its recent changes predict returns too. Unpack that for me.

**Expert:** Once you hold positions at more than one point on the curve, new signals appear. Basis-momentum, introduced by Boons and Porras Prado, is the past twelve-month return on the first-nearby contract minus the return on the second-nearby. It captures whether the front of the curve has been strengthening relative to the back. They show it predicts both spot and term premia, in time series and in the cross-section, better than plain carry or momentum, and they interpret it as compensation for imbalances when speculators and intermediaries cannot absorb hedging demand. Practical curve strategies include calendar-spread carry, curve-roll timing, butterfly trades on curvature and long-deferred against short-front positions that collect term premia.

**Host:** What would you add from the desk?

**Expert:** Why the curve is informative: the front of the curve reacts to inventories now; the back reacts to long-run cost. Their relative moves tell you whether the shock is temporary (front moves) or structural (whole curve moves). Combining signals: Fuertes, Miffre and Rallis showed that a double sort on momentum and term structure beats either alone. Basis-momentum is a compact way to combine the two in one number. Implementation detail: curve trades need roll-by-roll accounting. A spread position that looks flat can carry large single-leg exposures at expiry; rulebooks specify which contracts form each leg.

**Host:** The numbers to remember here: first minus second nearby, basis-momentum predicts spot and term premia better than benchmark characteristics, according to Boons and Porras Prado, Basis-Momentum, JF 2019; 1–3% a year, term premia from characteristic sorts, according to Szymanowska et al., An Anatomy of Commodity Futures Risk Premia, JF 2014.

**Host:** So the memory aid: Front strengthening against back. Basis-momentum asks whether the near contract has been winning.


## §8 Momentum and its causes

**Host:** Part D is momentum and value: cross-sectional and time-series momentum, the behavioural and risk explanations for why the premium exists, how to blend signals, and value as the natural partner to momentum.

**Host:** Next, momentum: cross-sectional and time series. Momentum comes in two flavours: relative (buy this year’s winners, sell the losers) and absolute (buy what is rising, sell what is falling). Why does that matter on a desk?

**Expert:** Cross-sectional momentum ranks commodities by their past return, usually the last twelve months skipping the most recent one, and goes long the top group and short the bottom group. It is market-neutral and earns the spread between winners and losers. Time-series momentum, documented by Moskowitz, Ooi and Pedersen across 58 instruments, looks at each market on its own: if its past twelve-month excess return is positive, go long; if negative, go short. Returns persist for one to twelve months and partly reverse afterwards. Time-series momentum is the engine of every trend-following CTA, because it can be long or short the whole market and so profits from big directional moves such as 2008 or 2022.

**Host:** What else should I hold on to?

**Expert:** The skip month: equity momentum skips the latest month because of short-term reversal. In commodities the evidence for skipping is weaker, but many indices keep it for robustness. Volatility scaling is essential: without it, natural gas and cocoa would dominate any momentum portfolio. Moskowitz, Ooi and Pedersen size each position to the same ex-ante volatility (40% per asset in their paper, before diversification). Which to use? Baz and co-authors show time-series momentum wins when the common factor trends, cross-sectional when dispersion dominates. CTAs mostly run time series; bank risk premia indices often run both.

**Host:** The numbers to remember here: 58 instruments, time-series momentum in equity, currency, commodity and bond futures; persistence for 1–12 months, partial reversal later, according to Moskowitz, Ooi and Pedersen, Time Series Momentum, JFE 2012; negative correlation, value and momentum are negatively correlated within and across asset classes, according to Asness, Moskowitz and Pedersen, Value and Momentum Everywhere, JF 2013.

**Host:** Let's put real numbers on it. A time-series momentum position.

**Expert:** Brent’s twelve-month excess return is +15%, so the sign is positive. Ex-ante volatility 40%; target 10% for this market. Position = +1 × 10% ÷ 40% = 0.25 of capital in notional, long. On $100m that is $25m of Brent, about 295 contracts at $84.78. If volatility falls to 20%, the same signal gives 0.50 of capital. Illustrative.

**Host:** So the memory aid: Cross-section asks who is winning; time series asks am I winning?.

**Host:** Let's move to what pays the momentum premium. Momentum survives because someone keeps paying for it: hedgers who must trade, investors who under-react, and inventories that adjust slowly. What is going on underneath?

**Expert:** There are four complementary explanations. First, behaviour: investors anchor on old prices and under-react to news, so prices move to fair value in steps rather than in one jump; later they over-react, which is why momentum partly reverses after a year. Second, hedging pressure: Moskowitz, Ooi and Pedersen found that speculators profit from time-series momentum at the expense of hedgers, who are willing to pay to reduce risk. Third, fundamentals: in commodities, low inventories cause both rising prices and backwardation, and stocks take months to rebuild, so price trends are partly a slow inventory cycle. Fourth, slow-moving capital and policy: central banks smooth rates, governments respond slowly, and supply takes years to respond to price, so macro trends last.

**Host:** Any finer points?

**Expert:** Risk premium or anomaly? If momentum were pure mispricing, it should have been arbitraged away. Its survival over a century across 67 markets, with painful losses at turning points, is consistent with a premium for bearing turning-point risk. The century evidence: Hurst, Ooi and Pedersen find trend following positive in every decade since 1880 and positive in eight of the ten largest drawdowns of a 60/40 portfolio. Crowding caveat: as managed-futures assets grew, short-term trends weakened. Recent research argues that short-horizon trend has stopped paying since about 2009 while medium and long horizons continue to work.

**Host:** The numbers to remember here: speculators gain, hedgers pay, time-series momentum profits come at the expense of hedgers, according to Moskowitz, Ooi and Pedersen, Time Series Momentum, JFE 2012; speculative activity, a commodity-based measure of speculative activity prices momentum portfolios, according to Bakshi, Gao and Rossi, Management Science 2019; low inventories, momentum and backwardation returns stem partly from selecting commodities when inventories are low, according to Gorton, Hayashi and Rouwenhorst, Fundamentals of Commodity Futures Returns.

**Host:** So the memory aid: Slow news, paid hedges, slow stocks, slow policy. Four slownesses make momentum.


## §9 Blending signals and value

**Host:** Now combining momentum, carry and basis-momentum. In commodities, carry and momentum point the same way more often than not, but blending them still improves risk-adjusted returns. Walk me through it.

**Expert:** Bakshi, Gao and Rossi show that three factors explain the cross-section of commodity returns: an average commodity factor (the market), a carry factor and a momentum factor. Fuertes, Miffre and Rallis found that double-sorting on momentum and term structure beats either signal alone, and Boons and Porras Prado showed basis-momentum adds information beyond both. The practical lesson is that a commodity risk premia index should not be a single signal. A blend of carry, momentum and value, each volatility-scaled and with sector caps, gives a smoother return because the signals fail at different times: carry fails when backwardation collapses, momentum fails at turning points, value fails in persistent trends.

**Host:** And the details a practitioner adds?

**Expert:** Correlation map (typical signs): carry and momentum positive; value and momentum negative; carry and value mildly negative. Volatility carry is positively correlated with equities and negatively with trend in crises. Sizing the sleeves: banks usually equalise risk across sleeves (risk parity), then apply a portfolio volatility target such as 8–10%. Do not over-engineer: each extra conditioning rule doubles the number of backtests you have run. Harvey and co-authors’ multiple-testing critique applies with full force to commodity factor blends.

**Host:** The numbers to remember here: three factors, average commodity, carry and momentum factors describe the cross-section; one- and two-factor models are rejected, according to Bakshi, Gao and Rossi, Management Science 2019; double sort, combining momentum and term structure signals improves on either alone, according to Fuertes, Miffre and Rallis, momentum and term structure, 2010; beyond carry and momentum, basis-momentum outperforms benchmark characteristics, according to Boons and Porras Prado, Basis-Momentum, JF 2019.

**Host:** So the memory aid: Three legs on the stool: market, carry, momentum. Add value for balance.

**Host:** Which brings us to value and mean reversion. Commodity value is the price today against its own long-run past, because supply eventually responds to price. How should someone new picture that?

**Expert:** Commodities have no earnings or book value, so value must be defined from prices. Asness, Moskowitz and Pedersen use the five-year reversal: the log of the average spot price from four and a half to five and a half years ago, divided by today’s price. A commodity that is far below its price five years ago is cheap; one far above is dear. The economic story is supply response: high prices bring new mines, wells and acreage with a lag of years, which eventually push prices down; low prices shut capacity and restore scarcity. Value is negatively correlated with momentum, so a 50/50 blend has a much higher Sharpe ratio than either. Practitioners add real-price, cost-curve and relative-value (spread) versions.

**Host:** What would you add from the desk?

**Expert:** Why value is weak alone in commodities: supply responses take years, and in that time a trend can run a long way. Stand-alone commodity value has had long dry spells; its job is to hedge momentum. Mean reversion at short horizons: liquidity-provision strategies that fade one- to five-day moves collect the premium Kang, Rouwenhorst and Tang identify for absorbing impatient speculators’ trades. Spread value is the trader’s value: physical traders think in relative value (location, quality, time spreads). Those spreads mean-revert because arbitrage (shipping, blending, storage) pulls them back.

**Host:** The numbers to remember here: five-year reversal, commodity value signal; value and momentum negatively correlated; funding liquidity is a partial common risk, according to Asness, Moskowitz and Pedersen, Value and Momentum Everywhere, JF 2013.

**Host:** Let's put real numbers on it. Value for copper and natural gas.

**Expert:** Copper: average spot five years ago $9,000, today $11,000. V = ln(9,000 ÷ 11,000) = −0.20: dear. Natural gas: average five years ago $6.00, today $3.50. V = ln(6.00 ÷ 3.50) = +0.54: cheap. A value sleeve is long gas, short copper; a momentum sleeve may hold the opposite. That disagreement is why the blend is smooth. Illustrative.

**Host:** So the memory aid: High prices cure high prices. Value bets that the cure arrives.


## §10 Volatility carry

**Host:** Part E is volatility carry, microstructure and index design: selling commodity insurance, strategies that feed on predictable flows, and how a bank assembles a multi-factor index.

**Host:** Turning to the volatility risk premium in commodities. Option buyers pay for insurance: implied volatility usually sits above the volatility that is later realised. Where do people get this wrong?

**Expert:** The variance risk premium is the difference between the variance priced into options and the variance that actually occurs. Sellers of options or variance swaps earn it on average, in exchange for large losses in spikes. Trolle and Schwartz found significantly negative variance risk premia (good for sellers) in crude oil and natural gas over eleven years. Heston and Todorov examined twenty futures markets from 2006 to 2020 and found significant premia in most, including energy, metals and grains, linked to fat tails, consistent with option dealers demanding compensation for holding idiosyncratic volatility risk. In commodities the shape of the risk matters: a natural gas variance swap behaves like a call (spikes happen on the upside), while crude oil’s resembles a put.

**Host:** What else should I hold on to?

**Expert:** Why the premium exists: hedgers buy options for protection and are price-insensitive; dealers who sell must hold inventory of tail risk and demand compensation. Commodity premium is less correlated with equities: an S&P 500 put-selling book loses in every equity crash; a natural gas call-selling book loses in cold snaps that have nothing to do with equities. That diversification is the selling point. But skew is the risk: selling the wrong wing is catastrophic. The OptionSellers.com collapse in November 2018 came from selling natural gas calls into a winter spike (X.2).

**Host:** The numbers to remember here: significantly negative, energy variance risk premia; shorting energy variance gives sizable Sharpe ratios, according to Trolle and Schwartz, Variance Risk Premia in Energy Commodities; 20 futures, 2006–2020, most assets had significant variance risk premia; linked to fat tails, according to Heston and Todorov, Exploring the Variance Risk Premium Across Assets.

**Host:** So the memory aid: Insurance is sold at a profit, until the house burns. Vol carry is the insurer’s business.

**Host:** On to designing volatility carry strategies. A short-volatility index is a machine for selling insurance with rules on size, wing and when to stop. What does a professional actually watch here?

**Expert:** The simplest design sells a one-month at-the-money straddle on each commodity, hedges the delta daily with futures and holds to expiry. Its profit is roughly half of gamma times the difference between implied and realised variance, summed over the days. Better designs choose the strike and wing to match the commodity’s risk (sell puts in oil, avoid naked calls in natural gas), size each leg by vega so that one market cannot dominate, skip event windows such as OPEC meetings or the USDA WASDE report, and cap or hedge the tail with cheap out-of-the-money options. Many bank volatility-premium indices are portfolios of these legs across energy, metals and grains, sometimes combined with variance swaps or a term-structure trade (sell the front, buy the back).

**Host:** Any finer points?

**Expert:** The P&L identity: for a delta-hedged option, daily P&L ≈ ½ × gamma × S² × (σ implied² − realised daily return² × 252) × dt. Theta pays you each quiet day; gamma charges you on big days. Gold volatility premium indices: banks run rules that sell short-dated gold straddles or strangles systematically (Volume IV covers JPMorgan, BNP Paribas and BBVA-style gold volatility indices). The same template extends across energy and grains. Capacity and crowding: option markets are shallower than futures. A popular index can depress implied volatility on its own selling dates, which compresses its own future returns.

**Host:** The numbers to remember here: about 0.8 × σ × √T × F, at-the-money straddle rule of thumb (from the primer); call-like, natural gas variance swap returns resemble a call option, according to Trolle and Schwartz, Variance Risk Premia in Energy Commodities.

**Host:** Let's put real numbers on it. One month of a short Brent straddle.

**Expert:** Futures $85, implied volatility 40%, one month. Straddle ≈ 0.8 × 0.40 × √(1/12) × 85 = $7.85 a barrel. Straddle gamma ≈ 2 × 0.399 ÷ (85 × 0.40 × 0.289) = 0.081. If realised volatility is 30%: P&L ≈ ½ × 0.081 × 85² × (0.40² − 0.30²) ÷ 12 = $1.71 a barrel, about $1,710 per 1,000-barrel straddle. If realised is 60%: P&L ≈ ½ × 0.081 × 7,225 × (0.16 − 0.36) ÷ 12 = −$4.88. A month of spikes erases almost three quiet months. Illustrative.

**Host:** So the memory aid: Sell the body, own the tail, skip the news. The three rules of vol carry.


## §11 Microstructure and multi-factor design

**Host:** Now for microstructure-driven strategies. Some of the most reliable commodity returns come from standing on the other side of flows that must happen on known days. Give me the mechanics.

**Expert:** Microstructure strategies exploit the fact that some traders must buy or sell at particular times regardless of price. Index funds roll on fixed days; annual rebalances shift weights in January; options pin near large open-interest strikes at expiry; settlement-price windows concentrate volume in a few minutes; CTAs buy or sell when their signals cross thresholds; and seasonal hedgers (farmers after harvest, utilities before winter) trade predictably. A strategy that anticipates or absorbs these flows earns a liquidity premium. Kang, Rouwenhorst and Tang show that short-term position changes are driven by impatient speculators, and that providing them liquidity earns a premium with the opposite sign to the long-run hedging premium.

**Host:** And the details a practitioner adds?

**Expert:** Conduct boundary: anticipating public flows is legitimate; trading ahead of a client’s order you know about is front-running and illegal. Bank QIS desks keep index rebalance information behind information barriers. The edge decays as it is published: after Mou’s paper and the CFTC’s 2008 report, index providers spread their rolls, and the front-running return fell. Expect any public microstructure edge to shrink. Data matter more than models: knowing tracked assets, roll schedules and the settlement mechanics of each contract is most of the work.

**Host:** The numbers to remember here: Sharpe up to 4.39, front-running the Goldman roll, 2000–2010, according to Mou, Front-Running the Goldman Roll; 3 days, lag of the CFTC Commitments of Traders report (Tuesday data, Friday release), according to Proflex Research, CTA positioning and trigger levels.

**Host:** So the memory aid: Know the calendar, be the counterparty. Forced flows are the bank desk’s oldest edge.

**Host:** Then there is building a multi-factor commodity index. The structurer’s job is to turn five premia into one rulebook that survives costs, crowding and committee scrutiny. Unpack that for me.

**Expert:** A bank multi-factor commodity index usually combines four to six sleeves: carry, momentum (cross-sectional and time series), value, curve or basis-momentum, and sometimes volatility carry. Each signal is standardised and capped so no market dominates, weights are set by inverse volatility within each sleeve, sleeves are combined at equal risk, and the whole portfolio is scaled to a volatility target. Costs are modelled contract by contract, because a strategy that trades lean hogs and Brent at the same notional has very different costs. The backtest must survive out-of-sample periods, parameter changes and sub-periods. Finally, the rulebook is written for the hedging desk: exact contracts, roll days, rebalance frequency, buffers and what happens in market disruption.

**Host:** What would you add from the desk?

**Expert:** Backtest hygiene: use point-in-time data (contracts that existed then, with their liquidity), realistic costs, and report the number of variants tried. A Sharpe ratio of 1.5 from the twentieth variant is worth far less than 0.7 from the first. Capacity: cap each position as a share of average daily volume (for example 1–5%). Small markets (oats, lumber, rough rice) look great in backtests and are untradeable at scale. What clients buy: pensions buy the diversified multi-factor index; hedge funds buy single sleeves to assemble themselves; insurers buy volatility-targeted versions with capital-efficient wrappers (B.3).

**Host:** The numbers to remember here: factor proliferation, popular strategies are popular because they worked; beware data mining, according to Baz, Granger, Harvey, Le Roux and Rattray, Dissecting Investment Strategies.

**Host:** So the memory aid: Payer, signal, risk, cost, rule. The five checks before launch.


## §12 Why trend works and signals as filters

**Host:** Part F is the mathematics of signals: the variance-difference theorem that says exactly when trend following makes money, signals as filters, the Kalman filter as the optimal trend estimator, carry and variance swaps in equations, and cointegration for relative value.

**Host:** Let's move to why trend following makes money: the variance-difference theorem. The P&L of a trend follower is, almost exactly, long-horizon variance minus short-horizon variance. Trends pay when prices drift further than daily noise would allow. What is going on underneath?

**Expert:** Take a single market and a trend follower that holds a position proportional to an exponential average of past returns. Write its P&L over a long period. A short piece of algebra (Dao, Bouchaud, Potters and colleagues at CFM) shows the P&L equals one half of the realised variance measured over the filter’s horizon minus one half of the variance measured day by day. If returns were independent, the two would be equal and the strategy would earn nothing but costs. If returns are positively autocorrelated (trends), long-horizon variance exceeds short-horizon variance and the strategy earns. That gives three deep intuitions. First, trend following is a bet on autocorrelation, not on direction. Second, it is long convexity: big moves in either direction raise long-horizon variance, so the P&L curve against market returns is a smile, like a long straddle (Fung and Hsieh model it with lookback straddles). Third, the cost of the straddle is paid daily in choppy markets, where short-term variance is high and nothing trends.

**Host:** Can you derive that for me without the algebra getting in the way?

**Expert:** the position. Position equals an exponentially weighted average of past returns (EMA filter with decay α). the P&L. Each day the P&L is yesterday’s position times today’s return. The double sum is a weighted sum of lagged products. expected P&L per day. Average P&L is the filter-weighted autocovariance of returns. Zero autocorrelation means zero expected profit. variance-difference form. Summing the autocovariances is the same as comparing variance measured over the filter horizon with daily variance (Dao and co-authors). convexity. The first term is the square of the cumulative move: a parabola in the market return. That is why trend P&L plotted against the market looks like a smile.

**Host:** Any finer points?

**Expert:** Why it works: autocorrelation comes from slow information diffusion, hedgers adjusting gradually, central banks moving in steps and supply responding with a lag. Each makes long-horizon moves larger than daily noise implies. Intuition for convexity: a trend follower is long after rises and short after falls. A big move in either direction pays because the position has already moved with it. That is the straddle. The cost of the straddle: in a choppy market the position flips repeatedly and buys high, sells low on each reversal. That bleed is the option premium; the variance-difference formula measures it exactly. Design consequence: the filter horizon chooses which variance you are long. Fast filters are long one-to-four-week variance and short daily variance; slow filters are long multi-month variance. Blending speeds diversifies across horizons of autocorrelation.

**Host:** The numbers to remember here: variance difference, trend performance is the difference between long-term and short-term realised variance, according to Dao, Nguyen, Deremble, Lempérière, Bouchaud and Potters, Tail Protection for Long Investors: Trend Convexity at Work, 2016; lookback straddles, explain trend-following fund returns better than asset indices, according to Fung and Hsieh, The Risk in Hedge Fund Strategies: Theory and Evidence from Trend Followers, RFS 2001; t ≈ 10 since 1800, statistical significance of trend excess returns over two centuries, according to Lempérière, Deremble, Seager, Potters and Bouchaud, Two Centuries of Trend Following, 2014.

**Host:** So the memory aid: Trend P&L = long variance minus short variance. Drift wins, chop pays the premium.

**Host:** Now signals as filters: kernels, lag and the speed trade-off. Every trend rule, from a 12-month return to a moving-average crossover, is a weighted sum of past returns. Seeing the weights tells you what the rule really does. Walk me through it.

**Expert:** Levine and Pedersen showed that all linear trend rules are the same object: signal = Σ c_k r_{t−k}, a set of weights c on past returns. A 12-month time-series momentum signal puts equal weight on each of the last 252 days and zero beyond. An exponential moving average of returns puts most weight on recent days, decaying geometrically. A moving-average crossover of prices (fast minus slow) turns out to put a hump-shaped set of weights on past returns: little weight on the last few days, most on a middle window, then fading. Seeing the kernel answers the practical questions. How fast does the rule react? Look at the centre of mass of the weights, its lag. How noisy is it? Look at how concentrated the weights are; more spread means smoother. What does it ignore? Days with zero weight. The trade-off is always the same: a rule that reacts faster is noisier and trades more; a smoother rule is late. There is no free lunch, only a choice of which part of the autocorrelation spectrum to harvest.

**Host:** Where does the formula come from?

**Expert:** general linear signal. Every linear trend rule is a weighted sum of past returns; the weights c_k are its kernel. time-series momentum. A box: equal weight on the last L days. EMA of price as returns. An exponential average of price lags price by a geometrically weighted sum of recent returns. crossover kernel. Fast minus slow gives weights (α_s^k − α_f^k): zero at k = 0, rising to a hump, then decaying. Both averages contain the latest returns, so they cancel. lag (centre of mass). The average age of the information in the signal. For an EMA with span n it is about n/2; for the 16/64 crossover about 40 days.

**Host:** And the details a practitioner adds?

**Expert:** Why it works: the kernel is the bet. If returns are positively autocorrelated at lags 20 to 80 days, a kernel concentrated there captures the effect and ignores noise at lags 1 to 5, where commodity returns often mean-revert. Intuition for the crossover hump: fast EMA minus slow EMA of price equals a weighted sum of returns where the most recent days carry little weight, because both averages contain them. The crossover is deliberately deaf to yesterday. The speed trade-off in numbers: a filter with lag L responds to a new trend after roughly L days, and its signal noise falls roughly with 1/√L. Doubling the span halves turnover and adds about 40% more smoothing, at the cost of a later entry. Design: CTAs blend several spans (Carver uses 2/8 to 64/256) so the combined kernel is broad, capturing autocorrelation across horizons without betting on one.

**Host:** The numbers to remember here: kernel equivalence, time-series momentum and moving-average crossovers are both linear filters of past returns, according to Levine and Pedersen, Which Trend Is Your Friend?, FAJ 2016; filter review, linear and nonlinear trend filters, their calibration and trade-offs, according to Bruder, Dao, Richard and Roncalli, Trend Filtering Methods for Momentum Strategies, 2011.

**Host:** So the memory aid: Show me the kernel and I will tell you the rule. Weights on past returns are the signal’s fingerprint.


## §13 Optimal trend estimation and carry mathematics

**Host:** Which brings us to optimal trend estimation: signal-to-noise and the kalman filter. If the price is a hidden trend plus noise, there is a best possible filter, and it is an exponential average whose speed is set by the signal-to-noise ratio. How should someone new picture that?

**Expert:** Suppose each day’s return is a slowly changing drift μ plus noise. The drift itself wanders: μ_t = μ_{t−1} + small shock of variance q. The daily noise has variance r, far larger. What is the best estimate of today’s drift? The Kalman filter answers exactly: update yesterday’s estimate by a fraction K of today’s surprise, μ̂_t = μ̂_{t−1} + K (r_t − μ̂_{t−1}). In steady state K is a constant set only by the ratio q/r, and the filter is an exponential moving average with decay 1 − K. That is a beautiful result: the EMA used by every CTA is not an arbitrary choice; it is the optimal estimator of a random-walk drift buried in noise. It also tells you how to choose the speed. Commodity drifts are tiny relative to daily noise (q/r around 10⁻⁴ to 10⁻³), so the optimal gain is small, about 1% to 3% a day, which corresponds to EMA spans of roughly 60 to 200 days. Faster filters overreact to noise; slower ones miss turning points.

**Host:** Build it up from first principles for me.

**Expert:** state-space model. Observed return = hidden drift + noise; the drift follows a slow random walk. predict. The best guess for today’s drift is yesterday’s, with uncertainty grown by Q. update. The gain K weighs how much to trust today’s return versus the prior estimate. steady state. When Q is much smaller than R the gain converges to roughly the square root of signal-to-noise. it is an EMA. The steady-state Kalman filter is an exponential moving average. A gain of 0.031 is a span of about 64 days.

**Host:** What would you add from the desk?

**Expert:** Why it works: the filter balances two errors. Moving too fast chases noise; moving too slowly misses changes in the drift. The gain that minimises total error depends only on how fast the drift moves relative to noise. Intuition for K ≈ √(q/r): if the drift changes very slowly (q tiny), you should average over many days to beat the noise. The square root appears because errors from noise fall with the square root of the averaging window. Expected Sharpe of a trend: the Sharpe ratio of trading an estimated drift is bounded by how predictable the drift is. With q/r = 10⁻³ the theoretical maximum daily Sharpe is about 0.03, roughly 0.5 a year per market before costs, which is why diversification across markets is essential. Beyond linear: if trends switch on and off (regimes), a hidden Markov model or a nonlinear response function (T.5) outperforms the linear filter. That is the step from generation 3 to generation 4 trend following.

**Host:** The numbers to remember here: Kalman and other filters, trend extraction methods for momentum strategies and their calibration, according to Bruder, Dao, Richard and Roncalli, Trend Filtering Methods for Momentum Strategies, 2011; Kalman filter, the same tool estimates the two Schwartz–Smith curve factors, according to Schwartz and Smith, Short-Term Variations and Long-Term Dynamics in Commodity Prices, Management Science 2000.

**Host:** So the memory aid: The best trend filter is an EMA tuned to signal-to-noise. K ≈ √(q/r).

**Host:** Turning to carry, mathematically: expected return, seasonality and crash risk. Carry is the expected return if spot follows a random walk. Everything clever in carry design is about making that estimate cleaner. Where do people get this wrong?

**Expert:** Koijen, Moskowitz, Pedersen and Vrugt define carry for any asset as the return earned if prices do not change. For a future, if spot stays put, the future converges to spot, so its return is (S − F)/F; using the two nearest contracts it is (F1 − F2)/F2 scaled to a year. Write the expected futures return as carry plus expected spot change minus risk premium adjustments: E[r] = carry + E[ΔS/S]. If spot is a random walk, E[ΔS/S] = 0 and carry is the whole expected return. In practice three things contaminate it. Seasonality: natural gas, heating oil, gasoline and grains have curves shaped by the calendar, so raw carry swings every month for no economic reason; subtract the average carry for the same calendar month over past years. Interest rates: a common rate component is in every carry; it cancels in a cross-sectional ranking. Noise: carry from two prices is jumpy, so practitioners average it over a few weeks. Finally, carry has negative skew: when a shortage ends, backwardated markets fall hard together, so the strategy must be risk-managed for those episodes.

**Host:** Take me through the derivation, one line at a time.

**Expert:** carry defined. The return of the future if spot is unchanged until expiry (Koijen, Moskowitz, Pedersen and Vrugt). expected return decomposition. Futures return is carry plus the expected spot change (scaled). Under a random-walk spot the second term is zero. using two contracts. With no reliable spot, use the slope between the first two futures, annualised. seasonal adjustment. Subtract the average carry for the same calendar month over the past Y years. carry and the curve model. In Schwartz–Smith terms, carry is mostly the speed of mean reversion times the short-term deviation.

**Host:** What else should I hold on to?

**Expert:** Why it works: carry is a noisy but unbiased estimate of the risk premium when spot is close to a random walk. It is the only premium you can read off a screen in real time. Intuition for seasonality: gas in January is expensive because of winter, not because of a shortage. Comparing January carry with past Januaries asks the right question: is this January tighter than usual? Carry and the Schwartz–Smith model: in P.4 terms, front carry ≈ κ χ (the speed of mean reversion times the short-term deviation) plus drift terms. High carry is a high χ, a dislocation expected to fade, which is why it predicts returns. Risk management: cap sector weights, scale by volatility, and watch the cross-sectional dispersion of carry. When dispersion collapses, the strategy has little to rank and its edge shrinks.

**Host:** The numbers to remember here: all asset classes, carry predicts returns in commodities, currencies, bonds and equities, according to Koijen, Moskowitz, Pedersen and Vrugt, Carry, JFE 2018; seasonality, commodity carry must be seasonally adjusted, according to Carry (working paper PDF); crash risk, carry losses cluster in liquidity crises, according to Brunnermeier, Nagel and Pedersen, Carry Trades and Currency Crashes, NBER 2008.

**Host:** So the memory aid: Carry is the return of a still world, after the calendar is removed.


## §14 Variance swaps and relative value

**Host:** On to the volatility premium, mathematically: variance swaps and the gamma–theta identity. A variance swap is a strip of options weighted by one over strike squared. Its P&L is realised minus implied variance, and that difference is the volatility risk premium. What does a professional actually watch here?

**Expert:** Two results underpin every volatility QIS. The first is the gamma–theta identity: a delta-hedged option earns ½ Γ S² (σ²_implied − σ²_realised) each day; over its life the P&L is the gamma-weighted gap between implied and realised variance. The second is the variance swap replication of Demeterfi, Derman, Kamal and Zou: a portfolio of out-of-the-money puts and calls with weights proportional to 1/K², plus a futures hedge, has a constant dollar gamma, so its P&L is exactly realised variance minus the strike, independent of where the price goes. That makes the variance risk premium measurable: Carr and Wu synthesise the variance swap rate from option prices and compare it with realised variance. In commodities, implied variance has on average exceeded realised (Trolle and Schwartz for crude and natural gas), so selling variance earns a premium. But a variance swap pays realised variance, not volatility, so a short position loses quadratically in a spike, and the strike is driven by out-of-the-money puts (oil) or calls (grains, gas), so the skew is part of what you sell.

**Host:** Can you derive that for me without the algebra getting in the way?

**Expert:** delta-hedged option P&L. Long option, short delta: gains when realised beats implied. A short option is the mirror image. the log contract. Itô’s lemma on ln S: dynamically holding 1/S of futures minus a log contract earns exactly half the integrated variance. replicate the log payoff. Any smooth payoff is a strip of options. For the log payoff the weights are 1/K². fair variance strike. Price today’s out-of-the-money options, weight by 1/K² and sum. This is how VIX-style indices are built. the premium. Carr and Wu measure it as realised minus synthetic variance; negative means option buyers overpay.

**Host:** Any finer points?

**Expert:** Why it works: producers buy puts and consumers buy calls to protect budgets; dealers who sell them demand compensation for gap risk they cannot hedge. Implied variance therefore sits above expected realised variance. Intuition for 1/K²: an option’s dollar gamma is concentrated near its strike and grows with price level. Weighting by 1/K² exactly offsets that growth, so the strip has the same gamma everywhere: a pure bet on variance. Convexity: because a variance swap pays σ², its fair strike exceeds the volatility-swap strike squared. A 40% variance strike means a volatility strike a little below 40%; the gap grows with the volatility of volatility. Risk management: size short variance by vega notional, cap the payout (capped variance swaps), avoid scheduled events, and recognise that a 3× spike in volatility makes a short variance position lose 8× its vega-equivalent.

**Host:** The numbers to remember here: synthetic variance swap, the variance swap rate is approximated by a portfolio of options; realised minus synthetic measures the premium, according to Carr and Wu, Variance Risk Premiums, RFS 2009; negative variance risk premium, in crude oil and natural gas, according to Trolle and Schwartz, Variance Risk Premia in Energy Commodities; replication, log contract and 1/K² option strip, according to Demeterfi, Derman, Kamal and Zou, More Than You Ever Wanted to Know about Volatility Swaps, 1999.

**Host:** So the memory aid: One over K squared makes gamma flat. Flat dollar gamma turns options into pure variance.

**Host:** Now for relative value: spreads, cointegration and mean-reversion trading. Cracks, calendars and location spreads are tied together by physical arbitrage. When a spread strays, physics pulls it back; the maths measures how fast. Give me the mechanics.

**Expert:** Most commodity relative-value trades rest on a physical arbitrage. A refinery turns three barrels of crude into two of gasoline and one of diesel, so the 3-2-1 crack spread cannot stay far below operating cost for long (refiners cut runs) or far above (they run flat out). Brent and WTI are linked by the cost of shipping crude across the Atlantic. Calendar spreads are bounded by storage cost. When the link holds, the spread is stationary: it wanders but returns to a mean. The statistical model is the Ornstein–Uhlenbeck process, dX = κ(θ − X)dt + σdW: κ is the speed of return, θ the mean, σ the volatility. The half-life ln2/κ tells you how long a typical deviation lasts, and the equilibrium standard deviation σ/√(2κ) tells you how far it strays. A rule then enters when the spread is z standard deviations from its mean and exits near the mean. Avellaneda and Lee formalised this for equities; in commodities the physical link makes the mean-reversion more reliable but exposes you to structural breaks, when a refinery closes or a new pipeline changes the economics.

**Host:** Where does the formula come from?

**Expert:** Ornstein–Uhlenbeck spread. The spread X is pulled towards its mean θ at speed κ, with noise σ. discrete estimation. Regress the daily change on the level. A negative b means mean reversion. half-life and equilibrium width. How long a deviation lasts and how far the spread typically strays. the trading score. Enter short when z exceeds +z*, long below −z*, exit near zero. expected profit per round trip. Wider entry earns more per trade but trades less; the optimum balances frequency against edge per trade.

**Host:** And the details a practitioner adds?

**Expert:** Why it works: someone with physical assets (a refinery, a tank, a ship) will trade the spread back to the cost of arbitrage. The strategy rents their arbitrage without owning the asset. Intuition for the threshold: entering further out earns more per trade but trades less often. With an OU process the optimal entry is usually 1 to 2 equilibrium standard deviations, depending on costs. Testing: use an augmented Dickey–Fuller or Johansen test for stationarity, estimate κ by regressing ΔX on X, and re-estimate on rolling windows. A half-life that drifts longer is a warning that the link is weakening. Pitfall: a spread that is stationary in sample can break permanently. Size relative-value trades for the regime break, not for the backtest volatility, and use stop-losses defined by fundamentals.

**Host:** The numbers to remember here: Ornstein–Uhlenbeck, mean-reverting residuals traded with s-score entry and exit rules, according to Avellaneda and Lee, Statistical Arbitrage in the US Equities Market, 2010.

**Host:** So the memory aid: Physics sets the mean, κ sets the clock. Half-life = ln 2 ÷ κ.


## §15 Algorithms: carry ranking and time-series momentum

**Host:** Part G walks through ten algorithms one step at a time, with the actual numbers the desk computes: carry ranking, time-series momentum, basis-momentum, value, optimal roll, front-running the index roll, volatility carry, the Turtle breakout, Carver's EWMAC and the multi-signal blend.

**Host:** Then there is carry ranking: the algorithm, step by step. Rule in one line: Rank markets by annualised front-to-second carry, buy the top third, sell the bottom third, scale each by volatility. Step through it with live numbers. Unpack that for me.

**Expert:** Rank markets by annualised front-to-second carry, buy the top third, sell the bottom third, scale each by volatility. Why it works: carry is the expected return if spot does not move; ranking removes the common interest-rate term and isolates relative scarcity (P.2, Q.4). The stepper below runs the algorithm on an illustrative set of markets: change the controls and watch each line of pseudocode, the picture and the table update. Every number is computed live in your browser.

**Host:** Step one: read the curve. What happens?

**Expert:** For each market take the two nearest futures. When the front is above the second the curve is in backwardation (bar to the right): a long position rolls up the curve. When it is below, the curve is in contango (bar to the left). Bars show (F1 − F2) ÷ F2 for one roll, before annualising.

**Host:** Step 2: compute carry?

**Expert:** Annualise the slope so contracts one and two months apart are comparable. Brent: (84.78 − 83.62) ÷ 83.62 × 12 ÷ 1 = +16.6%. Gold: (3690 − 3716) ÷ 3716 × 12 ÷ 2 = −4.2%. Gold’s carry is roughly minus the dollar interest rate plus the lease rate: it is almost always slightly negative. Natural gas in winter can show a huge negative number because the curve is seasonal; production indices seasonally adjust this.

**Host:** Step 3: rank?

**Expert:** Sort from highest to lowest carry. Today the top is Heating oil at +25.5% and the bottom is Natural gas at −72.3%. The strategy does not care about the level of prices, only about who is relatively more backwardated.

**Host:** Step 4: select longs and shorts?

**Expert:** Buy the top 3 and sell the bottom 3. The middle is left flat. Because the long and short books are equal in size, the portfolio is close to market-neutral: it earns the spread in carry, not the direction of commodities.

**Host:** Step 5: size by risk?

**Expert:** Each position gets weight in proportion to one over its volatility, so natural gas at 60% volatility gets about a third of the weight of copper at 22%. Longs are scaled to sum to +50% and shorts to −50% of capital. Risk check: 50% of the long book is energy. A production index would cap sector weights or run carry within each sector to avoid one oil shock deciding the month.

**Host:** Step 6: hold a month: p&l?

**Expert:** A futures position earns the spot change plus the roll: return ≈ spot move + carry ÷ 12. In this illustrative month oil fell 3–3.5%, but the long oil legs still earned about 1.3% from rolling up a backwardated curve, and the short natural gas leg made money twice: the price fell 8% and the contango roll worked in the short’s favour. Portfolio return = Σ weight × futures return = +0.22% for the month. Then the whole recipe runs again next month with new curves.

**Host:** What would you add from the desk?

**Expert:** Why it works: carry is the expected return if spot does not move; ranking removes the common interest-rate term and isolates relative scarcity (P.2, Q.4). How to use the stepper: press Play to run all steps, or step manually and read the highlighted pseudocode line beside the picture. What to watch: how the ranking or sizing changes when you move the controls, and which markets dominate risk.

**Host:** So the memory aid: Buy scarce, sell plentiful, size by storm.

**Host:** Next, time-series momentum: the algorithm, step by step. Rule in one line: For each market take the sign of its 12-month excess return, hold that direction, size to a 40% annualised volatility per market, rebalance monthly. Step through it with live numbers. Why does that matter on a desk?

**Expert:** For each market take the sign of its 12-month excess return, hold that direction, size to a 40% annualised volatility per market, rebalance monthly. Why it works: positive autocorrelation from slow information diffusion and gradual hedger adjustment (Q.1, Q.2). The stepper below runs the algorithm on an illustrative set of markets: change the controls and watch each line of pseudocode, the picture and the table update. Every number is computed live in your browser.

**Host:** Step one: look back. What happens?

**Expert:** Shade the last 12 months on each chart. The gold dot is the price 12 months ago and the coloured dot is today. The return between them is the only input to the direction. Brent: 84.8 ÷ 70 − 1 = +21.1%. Try the 3-month look-back: Brent’s rally earlier in the year no longer counts, and the signal flips to short. Speed choice is the biggest design decision in trend following.

**Host:** Step 2: take the sign?

**Expert:** The signal is simply the sign: Brent, Natural gas, Gold, Copper go long; Corn, Coffee go short. No ranking against other markets: if everything rose, everything is long.

**Host:** Step 3: measure volatility?

**Expert:** Estimate each market’s annual volatility from its monthly returns: the standard deviation of log returns times √12. Natural gas is about 23% and corn about 6%. (Production systems use daily data with an exponentially weighted window.).

**Host:** Step 4: scale to the target?

**Expert:** Leverage = target ÷ volatility, so each market contributes the same risk. With a 40% target, corn (low volatility) gets 6.90× its capital share and natural gas only 1.71×. Divide by the 6 markets to get portfolio weights. Gold: +1 × 40% ÷ 35.8% ÷ 6 = +18.6%.

**Host:** Step 5: next month’s p&l?

**Expert:** Hold for a month. Illustrative next-month moves: Brent −2.5%, natural gas +6.0%, gold +1.5%, copper −1.0%, corn +0.5%, coffee −4.0%. The portfolio makes +1.91%: trends that continue pay, reversals cost.

**Host:** Step 6: check the net exposure?

**Expert:** Unlike the carry book, time-series momentum is directional: net exposure is −15% of capital. In a broad commodity sell-off it can be heavily long at the top, which is why CTAs lose in sharp reversals (2023 and 2025 in the crises chapter) and win in long trends such as 2008 and 2022.

**Host:** What else should I hold on to?

**Expert:** Why it works: positive autocorrelation from slow information diffusion and gradual hedger adjustment (Q.1, Q.2). How to use the stepper: press Play to run all steps, or step manually and read the highlighted pseudocode line beside the picture. What to watch: how the ranking or sizing changes when you move the controls, and which markets dominate risk.

**Host:** So the memory aid: Up a year, stay long; down a year, stay short.


## §16 Algorithms: basis-momentum and value

**Host:** Let's move to basis-momentum: the algorithm, step by step. Rule in one line: Signal = momentum of the front contract minus momentum of the second contract over 12 months. Step through it with live numbers. What is going on underneath?

**Expert:** Signal = momentum of the front contract minus momentum of the second contract over 12 months. Long the highest, short the lowest. Why it works: the front outperforming the back reveals inventory stress and hedging pressure that the market absorbs slowly (P.3). The stepper below runs the algorithm on an illustrative set of markets: change the controls and watch each line of pseudocode, the picture and the table update. Every number is computed live in your browser.

**Host:** Step one: two return series. What happens?

**Expert:** Build two rolled return indices for Brent: one always holds the front contract, the other always holds the second. Over the year the front returned +24.0% and the second +15.0%.

**Host:** Step 2: take the difference?

**Expert:** Basis-momentum is the gap. Brent: +24% − +15% = +9 points.

**Host:** Step 3: rank and select?

**Expert:** Long the 2 highest, short the 2 lowest. Today: long Brent and Coffee, short Corn and Natural gas.

**Host:** Step 4: versus plain momentum?

**Expert:** Plain momentum ranks on the price trend, so it would short coffee (down 26%). Basis-momentum buys coffee, because its front fell less than its second contract: the curve is tightening even as prices fall. Gold, with a curve set by interest rates, shows almost no basis-momentum despite the biggest price rally. The paper finds basis-momentum explains returns that carry and momentum miss, with a long-short premium of roughly 20% a year in its sample before costs.

**Host:** Any finer points?

**Expert:** Why it works: the front outperforming the back reveals inventory stress and hedging pressure that the market absorbs slowly (P.3). How to use the stepper: press Play to run all steps, or step manually and read the highlighted pseudocode line beside the picture. What to watch: how the ranking or sizing changes when you move the controls, and which markets dominate risk.

**Host:** So the memory aid: Front beating back means stress building.

**Host:** Now value (five-year reversal): the algorithm, step by step. Rule in one line: Signal = log of the average price 4. Step through it with live numbers. Walk me through it.

**Expert:** Signal = log of the average price 4.5 to 5.5 years ago divided by today’s price. Long the cheapest third, short the dearest third. Why it works: supply responds to high prices with a multi-year lag, so long-horizon extremes revert (P.6). The stepper below runs the algorithm on an illustrative set of markets: change the controls and watch each line of pseudocode, the picture and the table update. Every number is computed live in your browser.

**Host:** Step one: compute value. What happens?

**Expert:** Value is the log of the old price over today’s. Positive means cheap against history. Gold: ln(1,800 ÷ 3,690) = -0.72 (very expensive). Wheat: ln(7.10 ÷ 5.40) = 0.27 (cheap).

**Host:** Step 2: standardise?

**Expert:** Convert both signals to z-scores across the eight markets so they share a scale. The correlation between the value and momentum z-scores here is -0.51: markets that have risen (momentum) are usually the expensive ones (value). That negative correlation is the whole point of blending.

**Host:** Step 3: blend?

**Expert:** Score = 0.5 × value z + 0.5 × momentum z. Move the slider: at 100% value the book shorts gold and buys wheat; at 0% it does the opposite. At 50% the two half-cancel on markets where they disagree and reinforce where they agree.

**Host:** Step 4: weights?

**Expert:** Subtract the average score and scale so that the absolute weights add to 100%: half long, half short. Asness, Moskowitz and Pedersen found value and momentum each have positive premia in commodities and a correlation of about −0.4 to −0.6 between them, so the 50/50 blend has a higher Sharpe ratio than either alone.

**Host:** And the details a practitioner adds?

**Expert:** Why it works: supply responds to high prices with a multi-year lag, so long-horizon extremes revert (P.6). How to use the stepper: press Play to run all steps, or step manually and read the highlighted pseudocode line beside the picture. What to watch: how the ranking or sizing changes when you move the controls, and which markets dominate risk.

**Host:** So the memory aid: Lean against the long excess.


## §17 Algorithms: optimal roll and front-running the index roll

**Host:** Which brings us to optimal roll (curve position): the algorithm, step by step. Rule in one line: Each month hold the contract on the curve with the highest roll yield per unit of volatility, subject to a liquidity floor. Step through it with live numbers. How should someone new picture that?

**Expert:** Each month hold the contract on the curve with the highest roll yield per unit of volatility, subject to a liquidity floor. Why it works: curve shapes are kinked by storage and hedging; choosing the contract avoids the most expensive roll (P.2, Q.4). The stepper below runs the algorithm on an illustrative set of markets: change the controls and watch each line of pseudocode, the picture and the table update. Every number is computed live in your browser.

**Host:** Step one: read the curve. What happens?

**Expert:** The Natural gas curve for the next twelve months. A seasonal curve: winter contracts are expensive, spring and summer cheap.

**Host:** Step 2: roll yield at each point?

**Expert:** If the curve stays put, a contract rolls down (or up) towards the price of the contract one month nearer. Annualise that one-month change for each point on the curve. Mar: (3.95 − 3.55) ÷ 3.55 × 12 = +135.2%.

**Host:** Step 3: pick the best contract?

**Expert:** The standard index holds Feb (roll yield +79.0%). The optimised index holds Mar (+135.2%), the best inside the liquidity limit of 12 months (red shading is excluded).

**Host:** Step 4: the saving?

**Expert:** The pick-up is +56.2% a year if the curve shape holds. In practice the gain is smaller: deferred contracts are less liquid, the curve moves, and in steep contango the far end also moves less with spot (lower beta). Over 1990–2020 optimised and deferred-roll indices beat front-month indices by roughly 2–4% a year, mostly in contango markets such as natural gas.

**Host:** What would you add from the desk?

**Expert:** Why it works: curve shapes are kinked by storage and hedging; choosing the contract avoids the most expensive roll (P.2, Q.4). How to use the stepper: press Play to run all steps, or step manually and read the highlighted pseudocode line beside the picture. What to watch: how the ranking or sizing changes when you move the controls, and which markets dominate risk.

**Host:** So the memory aid: Ride the steepest part of the slide.

**Host:** Turning to front-running the index roll: the algorithm, step by step. Rule in one line: Five days before the GSCI roll window, sell the front and buy the next contract; unwind during the roll. Step through it with live numbers. Where do people get this wrong?

**Expert:** Five days before the GSCI roll window, sell the front and buy the next contract; unwind during the roll. Why it works: predictable index flows must trade a fixed size at fixed dates; liquidity providers get paid (P.6, R.3). The stepper below runs the algorithm on an illustrative set of markets: change the controls and watch each line of pseudocode, the picture and the table update. Every number is computed live in your browser.

**Host:** Step one: the published schedule. What happens?

**Expert:** Business days 5 to 9 of the month (gold shading): the index sells 20% of its front-month position and buys the next contract each day. Everyone knows the dates and the sizes, because the methodology is public.

**Host:** Step 2: how big is the flow??

**Expert:** With $120bn tracking the index and about 21% in WTI: $120bn × 21% ÷ 5 days = $5.04bn a day. ÷ ($77.52 × 1,000 barrels) = 65,015 contracts a day. That is about 17.1% of front-month open interest every day for five days.

**Host:** Step 3: the spread gets pushed?

**Expert:** Selling the front and buying the next contract pushes the front-minus-next spread down (more contango). Here it widens by about $0.62 a barrel at the peak, then drifts back after day 9 as the pressure ends.

**Host:** Step 4: the front-runner’s trade?

**Expert:** The front-runner sells the spread 3 days early (red shading) and buys it back from the index during the window. On 5,000 spreads (5 million barrels) capturing about 55% of the move: $0.62 × 55% × 1,000 × 5,000 = $1,707,940. The index pays this every month. That is why roll-select, deferred and “roll early or late” versions exist, and why the window is now crowded.

**Host:** What else should I hold on to?

**Expert:** Why it works: predictable index flows must trade a fixed size at fixed dates; liquidity providers get paid (P.6, R.3). How to use the stepper: press Play to run all steps, or step manually and read the highlighted pseudocode line beside the picture. What to watch: how the ranking or sizing changes when you move the controls, and which markets dominate risk.

**Host:** So the memory aid: Be there before the crowd moves.


## §18 Algorithms: volatility carry and the Turtle breakout

**Host:** On to volatility carry: the algorithm, step by step. Rule in one line: Sell one-month at-the-money straddles, delta-hedge daily, size by vega so the position risks a fixed fraction of capital; skip months with implied below realised. Step through it with live numbers. What does a professional actually watch here?

**Expert:** Sell one-month at-the-money straddles, delta-hedge daily, size by vega so the position risks a fixed fraction of capital; skip months with implied below realised. Why it works: implied variance exceeds realised on average because hedgers pay for protection (Q.5). The stepper below runs the algorithm on an illustrative set of markets: change the controls and watch each line of pseudocode, the picture and the table update. Every number is computed live in your browser.

**Host:** Step one: sell the straddle. What happens?

**Expert:** Sell a call and a put struck at $77.50 with WTI at $77.52 and implied volatility 40%. premium ≈ 0.8 × 0.40 × 77.52 × √(21/252) = $7.16 a barrel. On 100 lots (100,000 barrels) that is $716,099 collected. At expiry it is profitable between $70.34 and $84.66, but a volatility seller does not wait for expiry: it hedges daily.

**Host:** Step 2: theta versus gamma?

**Expert:** After hedging delta, each day's P&L depends only on the size of the move. The option seller earns theta of $0.170 a barrel a day and pays ½ × Γ × move². Gamma here is 0.0891 per barrel. break-even move = 0.40 × 77.52 ÷ √252 = $1.95. Days quieter than $1.95 make money; bigger days lose, and losses grow with the square of the move.

**Host:** Step 3: ten days of hedging?

**Expert:** A path with realised volatility of 30%. Most days are small and earn theta. Day 8 is a 2.6-standard-deviation move of $3.84: it costs $65,750 in gamma, several days of theta at once. This is the shape of short volatility: small, steady gains and occasional sharp losses.

**Host:** Step 4: the cumulative p&l?

**Expert:** After ten days: $20,705. Set realised above implied (move the sliders) and the same strategy loses. The rule of thumb: P&L ≈ ½ Γ S² (σimplied² − σrealised²) per day. Commodity implied volatility has exceeded realised on average (Trolle and Schwartz find a negative variance risk premium in crude and natural gas), so the recipe earns over time, provided the index caps size, buys wings and avoids event days such as OPEC meetings.

**Host:** Any finer points?

**Expert:** Why it works: implied variance exceeds realised on average because hedgers pay for protection (Q.5). How to use the stepper: press Play to run all steps, or step manually and read the highlighted pseudocode line beside the picture. What to watch: how the ranking or sizing changes when you move the controls, and which markets dominate risk.

**Host:** So the memory aid: Sell insurance, hedge the delta, respect the spike.

**Host:** Now for turtle breakout: the algorithm, step by step. Rule in one line: Enter long on a 20-day high (short on a 20-day low), size each unit so 1 ATR equals 1% of equity, add a unit every half ATR up to four, stop at 2 ATR, exit on a 10-day opposite extreme. Step through it with live numbers. Give me the mechanics.

**Expert:** Enter long on a 20-day high (short on a 20-day low), size each unit so 1 ATR equals 1% of equity, add a unit every half ATR up to four, stop at 2 ATR, exit on a 10-day opposite extreme. Why it works: a breakout is a crude but robust trend filter; ATR sizing equalises risk; asymmetric exits cut losers and run winners (Q.1). The stepper below runs the algorithm on an illustrative set of markets: change the controls and watch each line of pseudocode, the picture and the table update. Every number is computed live in your browser.

**Host:** Step one: draw the channels. What happens?

**Expert:** The 20-day high (green dashes) is the entry trigger; the 10-day low (red dashes) is the exit. When price closes above the highest high of the previous 20 days, the system buys. Richard Donchian used channels like this in the 1950s and 1960s; the Turtles made them famous.

**Host:** Step 2: measure n and size a unit?

**Expert:** N is the market’s typical daily range in dollars. On the entry day N = $1.14 a barrel, so one contract moves about $1,136 a day. unit = 1% × $10m ÷ ($1.14 × 1,000) = 88 contracts. One unit risks about 1% of the account per N move, whatever the market.

**Host:** Step 3: enter and pyramid?

**Expert:** First trade: buy at $70.20 on day 38, then add a unit each time price rises half an N: $70.77, $71.34, $71.90. Pyramiding puts more size on only when the trade is already working.

**Host:** Step 4: trail the stop and exit?

**Expert:** Each add raises the stop for every unit to 2N below the latest entry, so risk is locked in as the trend grows. The position closes on the stop or on a 10-day low. Trades in this path: 1; total P&L $8,569,515 on a $10m account. Switch to the choppy market: several small losing breakouts appear. Trend systems typically win on fewer than 40% of trades and make their money from a handful of long trends.

**Host:** And the details a practitioner adds?

**Expert:** Why it works: a breakout is a crude but robust trend filter; ATR sizing equalises risk; asymmetric exits cut losers and run winners (Q.1). How to use the stepper: press Play to run all steps, or step manually and read the highlighted pseudocode line beside the picture. What to watch: how the ranking or sizing changes when you move the controls, and which markets dominate risk.

**Host:** So the memory aid: Break, size by ATR, pyramid, stop at two.


## §19 Algorithms: EWMAC and the multi-signal blend

**Host:** Then there is EWMAC (Carver): the algorithm, step by step. Rule in one line: Signal = (EMA16 − EMA64) of price divided by price volatility, scaled so its average absolute value is 10, capped at ±20; position = signal × capital × target volatility ÷ (10 × instrument volatility). Step through it with live numbers. Unpack that for me.

**Expert:** Signal = (EMA16 − EMA64) of price divided by price volatility, scaled so its average absolute value is 10, capped at ±20; position = signal × capital × target volatility ÷ (10 × instrument volatility). Why it works: a smooth hump-shaped kernel on past returns (Q.2) that is close to the Kalman-optimal filter (Q.3). The stepper below runs the algorithm on an illustrative set of markets: change the controls and watch each line of pseudocode, the picture and the table update. Every number is computed live in your browser.

**Host:** Step one: two moving averages. What happens?

**Expert:** The fast average (16 days) reacts quickly, the slow one (64 days) lags. Their gap is the raw trend. today: EMA16 130.02 − EMA64 123.40 = +6.62. A dollar gap means little on its own: $2 is a lot for corn and nothing for gold. So the next step normalises it.

**Host:** Step 2: normalise by volatility?

**Expert:** Divide by the standard deviation of daily price changes, σp = $2.38. Now the signal is in units of daily volatility and comparable across markets. +6.62 ÷ 2.38 = +2.79.

**Host:** Step 3: scale and cap each speed?

**Expert:** Multiply by a forecast scalar so that each speed’s average absolute forecast is about 10, then cap at ±20 so one wild reading cannot dominate. 8/32: +0.52 × 5.95 = +3.1. 16/64: +2.79 × 4.1 = +11.4. 32/128: +7.00 × 2.79 = +19.5.

**Host:** Step 4: blend the speeds?

**Expert:** Average the three forecasts and multiply by a forecast diversification multiplier (1.15) because averaging imperfectly correlated signals shrinks them. Cap again at ±20. 1.15 × mean(+3.1, +11.4, +19.5) = +13.0.

**Host:** Step 5: turn it into contracts?

**Expert:** Size with a 20% annual volatility target (τ) and a 10% risk weight for this market. σ% = 2.38 × 16 ÷ 129.24 = 29.4%. 1.30 × $20m × 20% × 10% ÷ (1,000 × 129.24 × 0.294) = 13.7 contracts. The chart shows how the position would have built and shrunk through the year: it scales in as the trend strengthens rather than flipping all at once, which is the main advance over the Turtle system.

**Host:** What would you add from the desk?

**Expert:** Why it works: a smooth hump-shaped kernel on past returns (Q.2) that is close to the Kalman-optimal filter (Q.3). How to use the stepper: press Play to run all steps, or step manually and read the highlighted pseudocode line beside the picture. What to watch: how the ranking or sizing changes when you move the controls, and which markets dominate risk.

**Host:** So the memory aid: Fast minus slow, over risk, capped at twenty.

**Host:** Next, multi-signal blend: the algorithm, step by step. Rule in one line: Combine trend, carry, value and basis-momentum forecasts with weights, apply a forecast diversification multiplier, then volatility-target and buffer the result. Step through it with live numbers. Why does that matter on a desk?

**Expert:** Combine trend, carry, value and basis-momentum forecasts with weights, apply a forecast diversification multiplier, then volatility-target and buffer the result. Why it works: different payers (P.6) give low correlation, raising the blend Sharpe by √(N ÷ (1 + (N − 1)ρ)) (R.5). The stepper below runs the algorithm on an illustrative set of markets: change the controls and watch each line of pseudocode, the picture and the table update. Every number is computed live in your browser.

**Host:** Step one: standardise each factor. What happens?

**Expert:** Put the three signals on one scale. Carry uses ranks first, so natural gas’s −72% winter carry counts as “lowest”, not as a number six times bigger than anything else. The bars show carry; the labels show all three z-scores.

**Host:** Step 2: composite score?

**Expert:** Score = (40 × carry + 35 × momentum + 25 × value) ÷ 100. Factors that disagree cancel: gold has strong momentum but poor carry and value, so its composite is +0.11.

**Host:** Step 3: risk weights?

**Expert:** Divide each score by the market’s volatility so that natural gas does not dominate, subtract the average so the book is dollar-neutral, and scale to 100% gross.

**Host:** Step 4: target 10% volatility?

**Expert:** Estimate portfolio volatility from the weights, the market volatilities and a uniform correlation of 0.3: σ = 10.5%. To hit the 10% target, multiply every weight by 0.95. leverage = 10% ÷ 10.5% = 0.95×.

**Host:** Step 5: trade and cost?

**Expert:** Compare with last month’s weights: total turnover 73% of capital, about 0.07% in costs at 10 basis points a trade. Production indices cap turnover, trade over several days and avoid the index roll window (A.6) to keep this down.

**Host:** What else should I hold on to?

**Expert:** Why it works: different payers (P.6) give low correlation, raising the blend Sharpe by √(N ÷ (1 + (N − 1)ρ)) (R.5). How to use the stepper: press Play to run all steps, or step manually and read the highlighted pseudocode line beside the picture. What to watch: how the ranking or sizing changes when you move the controls, and which markets dominate risk.

**Host:** So the memory aid: Blend the unlike, scale the whole, trade the gap.


## §20 Measuring risk and combining markets

**Host:** Part H is portfolio construction and research science: measuring risk, combining markets with shrinkage, risk parity and Kelly, trading costs and optimal execution, why most backtests lie, combining strategies and living with drawdowns, and regimes.

**Host:** Let's move to measuring risk: volatility estimators and volatility management. Every QIS position is signal ÷ volatility, so the volatility estimate is half the strategy. Better estimators use the high, low and open, not just the close. What is going on underneath?

**Expert:** A volatility-targeted strategy holds position = (target volatility ÷ forecast volatility) × signal. If the forecast is poor, the strategy is over-sized just before storms and under-sized in calm. Three ideas improve the forecast. First, weighting: an exponentially weighted moving average puts more weight on recent days, so the estimate reacts when risk changes. Second, more information per day: the close-to-close estimator throws away the intraday path; Parkinson uses the high–low range and is about five times more efficient, Garman–Klass adds open and close, and Yang–Zhang also handles overnight gaps, which matter for commodities that trade in sessions. Third, mean reversion: GARCH(1,1) recognises that volatility spikes fade, so the long-run forecast pulls back towards an average. Moreira and Muir showed why this matters for returns, not just risk: volatility rises faster than expected returns in stress, so cutting exposure when volatility is high raises the Sharpe ratio. For trend followers there is an extra subtlety: the volatility estimate should not be so fast that it cuts positions on the first day of a profitable trend.

**Host:** Can you derive that for me without the algebra getting in the way?

**Expert:** close-to-close. Sample variance of daily log returns, annualised by 252. EWMA. Exponential weights; RiskMetrics uses λ = 0.94 for daily data. Parkinson. The daily range carries about five times more information than the close. GARCH(1,1). Shocks raise variance, which then decays towards a long-run level at rate α + β. volatility targeting. Position equals target volatility over forecast, times the signal (Moreira and Muir show this raises Sharpe when volatility is persistent).

**Host:** Any finer points?

**Expert:** Why it works: risk is far more predictable than return. Volatility clusters, so today’s estimate predicts next month’s well, and dividing by it equalises risk across markets and through time. Intuition for range estimators: a day that trades between 70 and 76 but closes at 73 had real risk the close hides. The range captures it. Blend for robustness: practitioners often blend a fast EWMA with a long-run average (for example 70% 35-day, 30% 10-year) so the forecast neither ignores a regime change nor panics after one day. Pitfall: volatility targeting sells after losses and buys after gains in volatility terms; with transaction costs and gaps it can whipsaw. Cap daily changes in leverage and use a buffer.

**Host:** The numbers to remember here: volatility-managed portfolios, scaling by inverse variance raises Sharpe ratios and alphas across factors, according to Moreira and Muir, Volatility-Managed Portfolios, JF 2017; Yang–Zhang, drift-independent estimator using open, high, low and close, according to Yang and Zhang, Drift-Independent Volatility Estimation Based on High, Low, Open and Close Prices, J. Business 2000; GARCH(1,1), conditional variance with persistence, according to Bollerslev, Generalized Autoregressive Conditional Heteroskedasticity, J. Econometrics 1986.

**Host:** So the memory aid: Size by tomorrow’s storm, not yesterday’s. Forecast volatility, then divide.

**Host:** Now combining markets: mean-variance, shrinkage, risk parity and kelly. With 30 markets and noisy estimates, the best portfolio is usually the most humble one. Shrink correlations, equalise risk, and bet a fraction of Kelly. Walk me through it.

**Expert:** Markowitz says hold w = (1/λ) Σ⁻¹ μ. In theory that is optimal; in practice the inverse of a noisy covariance matrix amplifies estimation errors, so optimised portfolios pile into whichever markets happened to look best and least correlated in the sample. Three families of fixes exist. Shrinkage (Ledoit and Wolf) blends the sample covariance with a structured target such as constant correlation, which reduces error dramatically when there are many assets and few observations. Risk-based allocation drops expected returns altogether: inverse-volatility weights, equal risk contribution (risk parity) or hierarchical risk parity (López de Prado), which clusters markets by correlation and splits risk down the tree, avoiding the matrix inversion entirely. Finally, the overall leverage question: the Kelly criterion maximises long-run growth with leverage μ/σ², but full Kelly has brutal drawdowns and assumes you know μ exactly. Because Sharpe ratios are estimated with large error, professionals bet half Kelly or less, which keeps about three quarters of the growth with half the volatility.

**Host:** Where does the formula come from?

**Expert:** mean-variance. Optimal weights invert the covariance matrix; errors in Σ and μ are amplified. shrinkage. Blend the sample matrix S with a structured target F; Ledoit and Wolf choose δ to minimise expected error. equal risk contribution. Each market contributes the same share of portfolio variance. Kelly leverage. Long-run growth is a parabola in leverage f, maximised at μ/σ². fractional Kelly. Half Kelly keeps 75% of the excess growth with half the volatility. diversification multiplier. With equal weights and average correlation ρ, IDM = √(N ÷ (1 + (N − 1)ρ)).

**Host:** And the details a practitioner adds?

**Expert:** Why it works: estimation error, not model error, dominates portfolio construction. Methods that use less estimated information often beat the theoretically optimal method out of sample. Intuition for half Kelly: growth as a function of leverage is a parabola peaking at Kelly. Halving leverage moves you down the flat top: growth falls by only a quarter, volatility halves, and if your Sharpe estimate was too high you are protected from the steep right side, where overbetting destroys capital. Diversification multiplier: if N markets each target σ and their average correlation is ρ, portfolio volatility is σ√((1 + (N − 1)ρ)/N). Scale up by the inverse to hit the overall target; Carver calls this the instrument diversification multiplier. Constraint discipline: cap sector risk, cap single-market weight, and check that the realised correlation in a crisis (higher than average) does not breach risk limits.

**Host:** The numbers to remember here: shrinkage, well-conditioned covariance estimator for large dimensions, according to Ledoit and Wolf, Honey, I Shrunk the Sample Covariance Matrix, JPM 2004; hierarchical risk parity, clustering-based allocation more stable out of sample, according to López de Prado, Building Diversified Portfolios that Outperform Out of Sample, JPM 2016; Kelly criterion, growth-optimal betting and its application to markets, according to Thorp, The Kelly Criterion in Blackjack, Sports Betting and the Stock Market.

**Host:** So the memory aid: Invert the matrix and you invert your errors. Shrink, cluster, and halve Kelly.


## §21 Trading costs and research science

**Host:** Which brings us to trading costs: square-root impact, optimal execution and no-trade zones. Costs decide which signals survive. Impact grows with the square root of size, so the rule is: trade slowly, trade less, and do not chase small signal changes. How should someone new picture that?

**Expert:** A QIS that rebalances every day to the exact target position pays costs on every wiggle of the signal. Three results shape professional execution. The square-root law, observed across futures, equities and options, says the price impact of a metaorder of size Q is about Y σ √(Q/V), where V is daily volume and Y is of order one. Doubling size raises cost per contract by about 40%, not 100%, but the total cost still grows as Q^1.5, which caps capacity. Almgren and Chriss show how to slice a large order: trading fast reduces exposure to price risk but raises impact, and the optimal schedule is a hyperbolic decay whose speed depends on risk aversion. Gârleanu and Pedersen solve the dynamic version for a portfolio: aim at a weighted average of today’s target and future targets, and trade only a fraction of the gap each day; persistent signals deserve faster trading than fleeting ones. In practice this becomes a no-trade buffer: do not trade until the position is more than, say, 10% away from target, then trade back to the edge of the buffer.

**Host:** Build it up from first principles for me.

**Expert:** square-root impact. Relative impact grows with the square root of the order as a fraction of daily volume. total cost of an order. Total cost grows as size to the power 1.5, which is what caps capacity. Almgren–Chriss objective. Trade off expected impact against the risk of prices moving while you trade. optimal schedule. Remaining position decays faster when risk aversion λ or volatility σ is high, slower when impact η is high. Gârleanu–Pedersen aim. Each day, trade a fixed fraction of the gap towards an aim portfolio that weights persistent signals more.

**Host:** What would you add from the desk?

**Expert:** Why it works: order books are thin relative to institutional size, so liquidity providers charge for absorbing flow, and the cost of absorbing more flow rises less than proportionally because latent liquidity appears as prices move. Intuition for the buffer: a small change in the signal has small expected value but full transaction cost. Below a threshold the trade loses money on average; the buffer formalises that. Speed-cost matching: a signal whose edge decays in 3 days cannot afford 10 basis points of cost per turn; a signal with a 6-month horizon can. Compute the Sharpe after costs for each speed before including it. Capacity estimate: set the impact cost of the strategy’s annual turnover equal to its gross edge; the assets under management at which they meet is the theoretical capacity. Real capacity is perhaps a third of that.

**Host:** The numbers to remember here: square-root law, impact ∝ √(Q/V) across asset classes and decades, according to Bouchaud, The Square-Root Law of Market Impact, 2024; optimal execution, trade-off between impact and timing risk, according to Almgren and Chriss, Optimal Execution of Portfolio Transactions, J. Risk 2000; dynamic trading, trade partially towards an aim portfolio, according to Gârleanu and Pedersen, Dynamic Trading with Predictable Returns and Transaction Costs, JF 2013.

**Host:** So the memory aid: Aim in front of the target, trade a fraction of the gap. Impact ∝ √size.

**Host:** Turning to research science: why most backtests lie and how to test honestly. Try enough variations and one will look brilliant by chance. A new factor needs a t-statistic above 3, and a Sharpe ratio must be deflated for the number of trials. Where do people get this wrong?

**Expert:** Bailey, Borwein, López de Prado and Zhu showed that with only a few years of data, testing a few dozen strategy variants almost guarantees one with an in-sample Sharpe ratio above 1 even if none has any skill. The fixes are statistical honesty. First, the Sharpe ratio has a standard error: about √((1 + SR²/2)/T) in years, so a Sharpe of 0.5 over 10 years has a standard error near 0.33, barely significant. Lo showed further that serial correlation makes the usual √12 annualisation wrong, often overstating Sharpe for smoothed or trending returns. Second, multiple testing: Harvey, Liu and Zhu argue that after hundreds of published factors, a new one needs a t-statistic above about 3 rather than 2. Third, the deflated Sharpe ratio adjusts the observed Sharpe for the number of trials, their variance, skewness, kurtosis and sample length, giving the probability that the true Sharpe exceeds zero. Fourth, the probability of backtest overfitting measures how often the best in-sample configuration ranks below median out of sample across many splits. Above all: a strategy needs an economic reason (P.1–P.6). Statistics can only kill ideas, not prove them.

**Host:** Take me through the derivation, one line at a time.

**Expert:** Sharpe standard error. With T in years and annual Sharpe; non-normal returns widen it further (Lo). serial correlation. With autocorrelation ρ_k the √12 rule (η = √q) is wrong; positive ρ overstates the annual Sharpe. expected maximum of N trials. Even with zero skill, the best of N trials has a positive expected Sharpe; γ ≈ 0.5772. deflated Sharpe. Probability the true Sharpe exceeds the benchmark SR₀ set by the expected maximum, adjusted for skew γ₃ and kurtosis γ₄. multiple-testing hurdle. Harvey, Liu and Zhu: given hundreds of tested factors, t > 3 is the modern hurdle.

**Host:** What else should I hold on to?

**Expert:** Why it works: the maximum of N random Sharpe ratios grows like √(2 ln N) times their standard error. Ignoring N is the single biggest source of false discoveries. Intuition: if 100 people flip coins 10 times, someone gets 9 heads. They are not skilled; you just looked at the best. Practice: keep a research log of every variant tried, pre-register the test, use purged and embargoed cross-validation for overlapping returns, and judge parameters by plateaus (robust regions) rather than peaks. Live versus backtest: a reasonable expectation is a live Sharpe of half to two thirds of the backtest. Set a kill rule in advance, based on the backtest’s distribution of drawdowns.

**Host:** The numbers to remember here: t > 3.0, suggested hurdle for new factors given extensive data mining, according to Harvey, Liu and Zhu, … and the Cross-Section of Expected Returns, NBER 2014; deflated Sharpe ratio, corrects for selection bias, non-normality and sample length, according to Bailey and López de Prado, The Deflated Sharpe Ratio, JPM 2014; probability of backtest overfitting, framework using combinatorially symmetric cross-validation, according to Bailey, Borwein, López de Prado and Zhu, The Probability of Backtest Overfitting; serial correlation, invalidates the √12 rule for annualising Sharpe ratios, according to Lo, The Statistics of Sharpe Ratios, FAJ 2002.

**Host:** So the memory aid: Count your trials, deflate your Sharpe, demand t above 3.


## §22 Combining strategies, drawdowns and regimes

**Host:** On to combining strategies and living with drawdowns. Trend, carry, value and volatility carry have low or negative correlation, so a blend has a far higher Sharpe and shallower drawdowns than any one alone. What does a professional actually watch here?

**Expert:** The single most powerful idea in systematic investing is that combining weakly correlated strategies raises the Sharpe ratio. With two strategies of Sharpe S and correlation ρ, an equal-risk blend has Sharpe S√(2/(1 + ρ)). Trend and carry in commodities have correlation near zero; trend and value are negatively correlated, because value buys what trend sells. Asness, Moskowitz and Pedersen show that value and momentum together dominate either alone in every asset class. Drawdowns are the other side. A strategy with Sharpe 0.5 and 10% volatility has an expected maximum drawdown over 20 years of roughly 25% to 30%, and drawdowns lasting 2 to 4 years are normal. Investors who cannot sit through that will sell at the bottom, which is why the realised returns of investors in CTAs are below the funds’ returns. Understanding the expected drawdown distribution before trading is how professionals avoid turning a good strategy into a bad experience.

**Host:** Can you derive that for me without the algebra getting in the way?

**Expert:** blend volatility. Portfolio variance of two strategies. equal-risk blend Sharpe. With equal Sharpe and equal risk, the blend’s Sharpe depends only on correlation. N strategies. The same formula as the fundamental law’s effective breadth (P.5). drawdown of a drifting walk. Low-Sharpe strategies have drawdowns that scale with √T; simulate for exact numbers. Calmar and time under water. A drawdown-based ratio; together with time under water it describes what investors actually feel.

**Host:** Any finer points?

**Expert:** Why it works: each strategy is paid by a different counterparty (P.6): hedgers for carry, slow herds for trend, over-reaction for value, insurance buyers for volatility carry. Different payers rarely all stop paying at once. Intuition for drawdowns: a random walk with a positive drift still wanders below its peak for long periods. The lower the Sharpe, the longer and deeper the wanders. Expected maximum drawdown: for Sharpe S, volatility σ and horizon T, it grows roughly like σ√T for small S and saturates near σ²/(2μ) × ln-terms for large T. Simulate it; do not guess. Governance: decide in advance what drawdown would make you stop, based on the simulated distribution, and do not change rules during a drawdown.

**Host:** The numbers to remember here: value and momentum everywhere, negative correlation between value and momentum across asset classes, according to Asness, Moskowitz and Pedersen, Value and Momentum Everywhere, JF 2013; Sharpe of combined strategies, diversification across signals is the main source of robust performance, according to Alpha Architect on Hurst, Ooi and Pedersen, A Century of Evidence.

**Host:** So the memory aid: Blend the unlike; expect the drawdown. √(2 ÷ (1 + ρ)) is the blending bonus.

**Host:** Now for regimes and conditioning: when strategies work and when they do not. Premia are not constant. Trend loves high dispersion and crises; carry loves calm; value loves extremes. Conditioning helps, but timing is harder than it looks. Give me the mechanics.

**Expert:** Every strategy has good and bad environments. Trend following earns most when cross-asset dispersion and volatility are high and moves persist: 2008, 2014, 2022. It struggles in sharp reversals and range-bound markets. Carry earns steadily in calm, well-supplied markets and crashes when shortages end abruptly or liquidity dries up. Value works best after extreme moves. Inflation regimes matter for commodities as a whole: in inflationary decades commodities and trend both shine. It is tempting to switch strategies on and off by regime, but three warnings apply. Regimes are identified with a lag, by which time much of the move has happened. The number of regime episodes is small, so conditional backtests are badly overfitted. And strategy timing based on recent performance tends to fail because strategy returns themselves have little autocorrelation. The professional compromise: use regime information for mild tilts and risk scaling, keep the core blend static, and test every conditioning rule with the honesty of R.4. Hidden Markov models, which infer a latent calm or stressed state from returns and volatility, are the standard tool.

**Host:** Where does the formula come from?

**Expert:** two-state model. A hidden calm or stressed state that persists with probability p_ii. state-dependent returns. Each state has its own mean and volatility. filtered probability. Hamilton filter: update belief in each state from each new return. conditional sizing. Tilt exposure mildly with the filtered probability, rather than switching. expected duration. With p = 0.95 a state lasts about 20 periods on average.

**Host:** And the details a practitioner adds?

**Expert:** Why it works: each premium is paid by a particular counterparty under particular conditions; when those conditions fade, so does the payment. Intuition for small tilts: a regime signal with low accuracy still adds value if used gently; used as an on–off switch it adds turnover and big errors. Daniel and Moskowitz: momentum crashes are partly forecastable from bear-market state and high volatility; scaling by forecast volatility and the bear-market indicator roughly doubles the Sharpe of equity momentum. Commodity specific: inventory levels and curve shape are natural regime variables; low inventories mean backwardation, higher carry and more violent trends.

**Host:** The numbers to remember here: momentum crashes, momentum losses concentrate in rebounds after market declines; dynamic scaling helps, according to Daniel and Moskowitz, Momentum Crashes, JFE 2016; trend and crises, trend strategies have performed well in most major crises over a century, according to Alpha Architect on Hurst, Ooi and Pedersen, A Century of Evidence.

**Host:** So the memory aid: Tilt, don’t time. Regimes inform sizing; they rarely justify switching off.


## §23 What a CTA is and its history

**Host:** Part I is the CTA deep dive: what a trend follower is, the history from Donchian to the Turtles to the big systematic firms, the four generations of signals, position sizing, machine learning, execution, trigger levels and the performance smile.

**Host:** Next, what a cta is and why trend works. A commodity trading adviser runs systematic futures portfolios across every asset class, with time-series trend at the core. Why does that matter on a desk?

**Expert:** The name is regulatory: in the United States a commodity trading adviser is registered with the CFTC to advise on futures. In practice the label means managed-futures funds such as Man AHL, Winton, Aspect, Transtrend, Campbell, Graham and Dunn. They trade 50 to several hundred liquid futures and forwards: equity indices, government bonds, short-term rates, currencies, energy, metals and agriculture. Most of their return comes from following trends, sized so that each market contributes similar risk. Trend works for the reasons in M.2, and its pay-off has a special shape: small losses in choppy markets, large gains in sustained moves. That shape looks like a long straddle on the market, which is why CTAs often make money in long crises.

**Host:** What else should I hold on to?

**Expert:** Crisis alpha is not guaranteed: trend profits in crises that unfold over weeks (2008, 2022) and loses in sudden V-shaped reversals (October 1987, March 2023). Commodities inside a CTA: energy, metals and grains provide many of the cleanest trends (oil 2014–15, 2022; cocoa 2024), but commodity markets are less liquid, so they receive smaller notional weights and tighter capacity limits. What you should be able to say: a CTA is long volatility of trends, short volatility of noise, diversified across markets, and sized by risk.

**Host:** The numbers to remember here: 67 markets, 1880–2016, trend following positive in every decade; positive in 8 of the 10 largest 60/40 drawdowns, according to AQR, A Century of Evidence on Trend-Following; about 11% net, hypothetical net return at about 9.7% volatility in the century study (gross about 18%), according to Alpha Architect on Hurst, Ooi and Pedersen, A Century of Evidence; +20.1%, SG CTA Index in 2022, its best year since 2000, according to Hedgeweek on CTA returns in 2022.

**Host:** So the memory aid: Many markets, one rule: follow, size, cut, repeat.

**Host:** Let's move to A history of trend following. From Donchian’s channels in the 1950s to transformers in the 2020s, the idea has stayed the same while the engineering has changed completely. What is going on underneath?

**Expert:** Trend following began as chart reading. Richard Donchian, who launched the first public futures fund in 1949, codified rules such as buying a four-week high. In the 1970s Dunn and Campbell turned rules into tested computer programs. In 1983 two experiments became legends: Richard Dennis trained novice "Turtles" to trade a written breakout system and made several of them famous traders, and Harvard professor John Lintner showed that adding managed futures to a stock and bond portfolio lowered risk. In 1987 Michael Adam, David Harding and Martin Lueck founded AHL, which grew inside Man Group; Harding left to found Winton in 1997. The 2000s brought scale and diversification; 2008 made trend famous; the 2010s tested its patience; 2022 rewarded it again.

**Host:** Any finer points?

**Expert:** The lost decade: Winton’s own history describes 2011–2018 as a lost decade for trend-following CTAs, with the wider industry in a sustained drawdown. Survivors diversified signals and markets. Each generation answered a failure: binary breakouts whipsawed, so systems moved to continuous signals; single speeds missed turns, so they blended speeds; crowding hurt, so they added alternative markets and non-trend signals. Sources: Winton’s history and Man AHL describe the firms’ own evolution; the dates for Dunn, Campbell and AHL’s founding are from the primer.

**Host:** The numbers to remember here: 1949, Futures, Inc. started by Richard Donchian, the first publicly managed futures fund, according to CME Group, What are managed futures?; $1.6m, two employees, Winton at launch in October 1997, according to Winton, Our history; 1983, Lintner’s paper on managed futures in portfolios of stocks and bonds, according to CME Group, Lintner Revisited; all positive, every CTA in the SG managed futures database reported positive returns in 2008, according to The Hedge Fund Journal, Managed futures in 2008.

**Host:** So the memory aid: Donchian drew it, Dennis taught it, Lintner proved it, AHL scaled it.


## §24 Breakouts, moving averages and the equivalence

**Host:** Now generation 1: breakouts and the turtle system. The Turtle system is a complete trading machine on one page: markets, size, entry, stops, exits and tactics. Walk me through it.

**Expert:** The Turtles traded about twenty liquid futures. Volatility was measured as N, the 20-day exponential average of the true range. A unit was sized so that a one-N move equalled 1% of account equity, so every market carried the same risk. System 1 entered on a 20-day breakout (skipped if the previous breakout would have been a winner) and exited on a 10-day opposite breakout; System 2 entered on a 55-day breakout and exited on a 20-day opposite breakout. Units were added every half N in the trade’s favour, up to four, and every unit had a stop two N away. Limits capped units per market, per correlated group and per direction. The genius was not the entry rule but the sizing and the stops: losses were small and equal, winners were allowed to run.

**Host:** And the details a practitioner adds?

**Expert:** Why breakouts work as trend filters: a new 20-day high is a simple, robust statement that the recent drift is up. It is a non-linear filter, active only at extremes, so it trades less than a moving-average crossover. Weaknesses that led to Generation 2: binary signals jump from flat to full size, giving large turnover at signal flips; channel stops are hit by noise in high-volatility markets; and the skip rule for System 1 is path-dependent. Use today: breakout signals survive inside modern CTAs as one speed among many and in short-term systems, usually with continuous position scaling instead of on-off units.

**Host:** The numbers to remember here: 1% of equity per N, Turtle unit size: dollar volatility of one unit equals 1% of the account, according to The Original Turtle Trading Rules; 20-day and 55-day, System 1 and System 2 breakout entries, according to The Original Turtle Trading Rules; 2N, stop distance for every unit; units added every ½N, up to four, according to The Original Turtle Trading Rules.

**Host:** Let's put real numbers on it. A Turtle unit in gold.

**Expert:** Account $10m; 1% = $100,000. Gold N = $45 an ounce; one contract is 100 ounces, so N in dollars = $4,500 per contract. Unit = 100,000 ÷ 4,500 = 22 contracts. Stop at 2N = $90 below entry: loss at stop ≈ 22 × $9,000 = $198,000, about 2% of equity. Add a unit every $22.50 in favour, up to four units (88 contracts), raising all stops each time. Illustrative.

**Host:** So the memory aid: N sizes, 20 or 55 enters, 2N stops, 10 or 20 exits. The Turtle haiku.

**Host:** Which brings us to generation 2: moving averages and time-series momentum. Moving-average crossovers and time-series momentum look different but are the same family of linear filters on past returns. How should someone new picture that?

**Expert:** The second generation replaced breakouts with moving averages. The simplest rule is long when the price is above its moving average; the classic crossover rule is long when a fast average (say 50 days) is above a slow one (say 200 days). Time-series momentum takes the sign of the past twelve-month return. Levine and Pedersen proved that in their general forms these are equivalent: every linear trend filter, including moving-average crossovers, time-series momentum, the Hodrick-Prescott filter and the Kalman filter, is a weighted sum of past returns. Each filter therefore has a trend signature: how much weight it puts on returns at each lag. A twelve-month momentum signal weights all returns over the year equally; a crossover puts a hump-shaped weight on recent-but-not-latest returns.

**Host:** What would you add from the desk?

**Expert:** Why exponential averages: a simple moving average changes when an old price drops out of the window, a ghost signal unrelated to today. Exponential averages fade old prices smoothly. Sign versus size: a sign rule is on or off; a linear rule scales with the strength of the trend. Most modern CTAs use linear or capped-linear rules (T.5) because they trade less at signal flips. Speed is the key parameter: fast filters catch turns early but whipsaw; slow filters ride big trends but give back gains at turns. The Generation 3 answer is to blend speeds.

**Host:** The numbers to remember here: equivalent, time-series momentum and moving-average crossovers are equivalent in their general forms; all linear filters have trend signatures, according to Levine and Pedersen, Which Trend Is Your Friend?, FAJ 2016; 1, 3 and 12 months, lookbacks combined in the century study, according to AQR, A Century of Evidence on Trend-Following.

**Host:** So the memory aid: Every trend rule is a weighted sum of past returns. Choose the weights, not the name.


## §25 Continuous signals and sizing

**Host:** Turning to generation 3: continuous multi-speed signals. The modern core signal is an exponential crossover, normalised by volatility, scaled, capped and blended across speeds. Where do people get this wrong?

**Expert:** Robert Carver’s exponentially weighted moving average crossover, EWMAC, is the open-source template. Compute EMA(16) minus EMA(64) on back-adjusted prices, divide by the standard deviation of price changes so that a gold signal and a natural gas signal are comparable, then multiply by a forecast scalar so that the average absolute forecast is 10, and cap the result at plus or minus 20. Repeat for several speed pairs (2/8, 4/16, 8/32, 16/64, 32/128, 64/256), drop the speeds too fast for the market’s costs, and average them. Man AHL researchers (Baz and co-authors) use a similar construction with three speed pairs and a response function that shrinks very strong signals, because extreme trends are more likely to reverse.

**Host:** What else should I hold on to?

**Expert:** The response function: in the Man AHL construction, the normalised signal x is passed through x · exp(−x²/4) / 0.89, which peaks near x = √2 and declines for stronger trends. Many CTAs use a cap or a sigmoid instead. Forecast diversification multiplier: averaging imperfectly correlated forecasts shrinks their size; multiply by a factor (often 1.1–1.3) to restore the target average of 10. Costs decide the fastest speed: a speed is allowed only if its expected turnover times cost per trade is below a fraction of its expected Sharpe ratio. Natural gas and Brent can trade faster speeds than oats.

**Host:** The numbers to remember here: EMAC(16, 64), standard Carver crossover; raw forecast divided by price volatility, according to QuantConnect on Carver, Advanced Futures Trading Strategies; average absolute 10, cap 20, Carver forecast scaling; forecast scalar about 4.1 for the 16/64 pair, according to QuantConnect on Carver, Advanced Futures Trading Strategies; three speeds with response function, MACD-style signals in the Man AHL comparison study, according to Baz, Granger, Harvey, Le Roux and Rattray, Dissecting Investment Strategies.

**Host:** Let's put real numbers on it. An EWMAC 16/64 forecast for Brent.

**Expert:** EMA(16) = $84.00, EMA(64) = $80.00, so the raw crossover is $4.00. Daily price volatility = 84.78 × 0.40 ÷ √252 = $2.14. Normalised signal = 4.00 ÷ 2.14 = 1.87. Scaled forecast = 1.87 × 4.1 = 7.7, a moderate long (average strength is 10, cap 20). Illustrative.

**Host:** So the memory aid: Cross, normalise, scale, cap, blend. Five verbs build the modern trend signal.

**Host:** On to position sizing and portfolio construction. Signal says which way; volatility targeting says how much. Most of a CTA’s edge is in sizing. What does a professional actually watch here?

**Expert:** Position size in contracts equals the forecast divided by 10, times the capital at risk for that market, divided by the dollar volatility of one contract. The capital at risk comes from a portfolio volatility target (say 12% a year), shared across markets by risk budgets (often equal by asset class, then equal within), and scaled up by an instrument diversification multiplier because a diversified portfolio has lower volatility than the sum of its parts. When a market becomes more volatile, the position shrinks automatically; when it calms, it grows. Moskowitz, Ooi and Pedersen size each market to the same ex-ante volatility; practitioners add correlation-aware adjustments, leverage limits, margin-to-equity caps and buffering, which only trades when the ideal position moves outside a band around the current one.

**Host:** Any finer points?

**Expert:** Volatility targeting is itself a strategy: it cuts exposure after volatility spikes, which historically improved risk-adjusted returns in equities and credit; in commodities the effect is smaller but it controls tail risk. Correlations break in crises: in 2008 and 2022 many trends became one trade (long dollar, short bonds, long energy). Correlation-aware sizing cuts exposure when markets cluster. The same machinery sets bank QIS: volatility-targeted commodity indices and decrement indices use the same formulas (see the derivatives-based ETF and volatility-target index material in the library).

**Host:** The numbers to remember here: equal ex-ante volatility, each instrument scaled to the same volatility in the time-series momentum study, according to Moskowitz, Ooi and Pedersen, Time Series Momentum, JFE 2012; +1.04 to −0.33, a simple S&P 500 trend model swung from 104% long to 33% short between 19 Feb and 11 Mar 2020, from price and volatility alone, according to Proflex Research, CTA positioning and trigger levels.

**Host:** Let's put real numbers on it. Contracts for the Brent forecast.

**Expert:** Capital $500m, target volatility 12%, diversification multiplier 2.0, Brent risk weight 3%: annual risk budget = 500m × 0.12 × 2.0 × 0.03 = $3.6m. One contract’s annual dollar volatility = 84.78 × 1,000 × 0.40 = $33,912. Forecast 7.7 ÷ 10 = 0.77. Contracts = 0.77 × 3.6m ÷ 33,912 = 82 contracts long. At 20% volatility the answer doubles to about 163. Illustrative.

**Host:** So the memory aid: Forecast over ten, times risk budget, over contract volatility.


## §26 The frontier: machine learning, execution and replication

**Host:** Now for generation 4: adaptive signals, new markets and machine learning. Since 2015 CTAs have attacked their two weaknesses, turning points and crowding, with adaptive speeds, alternative markets and learning models. Give me the mechanics.

**Expert:** Four lines of work define the current frontier. First, adaptive speed: Garg, Goulding, Harvey and Mazzoleni classify markets into bull, correction, bear and rebound phases from fast and slow momentum signs, and choose speed dynamically to react better at turning points. Second, alternative markets: managers add hundreds of less crowded contracts (Chinese commodity futures, power, emissions, dairy, regional interest rates) whose trends are less arbitraged. Third, non-trend sleeves: carry, value, seasonality, skew and fundamental signals blended with trend to smooth the path. Fourth, machine learning: Lim, Zohren and Roberts train neural networks to output positions directly by maximising the Sharpe ratio (Deep Momentum Networks), and Wood and co-authors add attention (the Momentum Transformer) to capture regimes at several timescales.

**Host:** And the details a practitioner adds?

**Expert:** Honest backtesting of machine learning: ML trend papers usually report large improvements before costs; the real test is net of costs, out of sample and across regimes. Your own learning plan for AI-driven trend following starts with classical trend and honest backtests for this reason. Interpretability matters to allocators: a pension committee will accept "long because the 16/64 trend is strong"; it struggles with "long because a hidden layer said so". The Momentum Transformer’s attention weights were designed partly to answer that. Short-term trend has faded: recent research argues that short-horizon trends stopped paying reliably after about 2009, consistent with faster information and more competition. The frontier has moved to medium speeds, alternative markets and blends.

**Host:** The numbers to remember here: four phases, bull, correction, bear and rebound defined from 12-month and 1-month momentum signs, according to Garg, Goulding, Harvey and Mazzoleni, Momentum Turning Points; Sharpe-optimised, networks trained to output positions that maximise the Sharpe ratio, according to Lim, Zohren and Roberts, Deep Momentum Networks; attention-LSTM hybrid, Momentum Transformer adapts to regimes such as the 2020 pandemic, according to Wood, Giegerich, Roberts and Zohren, Momentum Transformer.

**Host:** So the memory aid: Adapt the speed, widen the map, add other premia, let the model learn the weights.

**Host:** Then there is execution, rolls, capacity and replication. A CTA is also an execution business: millions of contracts a year, hundreds of rolls and costs that decide which signals survive. Unpack that for me.

**Expert:** Execution turns paper returns into real ones. CTAs split orders across the day with algorithms, trade near the close or at settlement to match their marks, and roll futures on their own schedules (not the index window) to avoid crowding. Costs come from the bid-offer spread, market impact that grows with size, and roll slippage. Capacity is set by the least liquid markets and the fastest signals: a $50bn manager cannot trade fast signals in cocoa. Replication is the newest arena: index replication infers the industry’s positions from returns by regression; mechanical replication runs a small set of simple trend models directly. Kaminski and Zhao of AlphaSimplex compare the two for ETF design and propose hybrids.

**Host:** What would you add from the desk?

**Expert:** Replication economics: a regression on index returns lags turning points, because the regression needs weeks of returns to see a change; mechanical replication reacts immediately but may not match the index. Fees have compressed: two-and-twenty has given way to lower management fees and replication ETFs; the bank alternative is a trend QIS swap with an all-in fee (B.3). Commodity execution detail: limit-up and limit-down rules in grains and livestock, LME prompt dates and early Brent expiry all change execution compared with financial futures.

**Host:** The numbers to remember here: index versus mechanical replication, two ETF designs for managed futures beta, plus hybrids, according to Kaminski and Zhao, Tracking Trend (AlphaSimplex, 2025).

**Host:** So the memory aid: Signal is free; execution is the business.


## §27 Positioning and performance anatomy

**Host:** Next, positioning, trigger levels and market impact. Because CTAs trade by rule, their flows can be modelled, anticipated and traded against, in commodities as in equities. Why does that matter on a desk?

**Expert:** Bank strategists publish CTA positioning estimates by running a library of standard trend models on each market. From those models they compute trigger levels: the prices at which signals flip and the flows that would follow. The flows are pro-cyclical: as prices fall, more signals turn short, and rising volatility shrinks long positions further, so selling accelerates into a sell-off. Official data are limited: the CFTC’s weekly Commitments of Traders report lumps CTAs into managed money or leveraged funds, with Tuesday positions released on Friday. In commodities, CTA flows are large relative to liquidity in markets such as gold, copper, cocoa and natural gas, so trend reversals can become violent liquidations, as in gold’s sharp November 2026 fall.

**Host:** What else should I hold on to?

**Expert:** Trading the trigger: if a market is near a level where many models flip short, liquidity providers widen offers and some funds pre-position. The trigger can then become self-fulfilling, or be absorbed if fundamental buyers step in. When CTAs buy back: after a sell-off, falling volatility allows larger positions and short signals eventually fade, so CTA buying often supports rebounds weeks later. In commodities watch the COT plus curve: a crowded managed-money long in backwardation (carry supporting) is more stable than a crowded long in contango.

**Host:** The numbers to remember here: 78% of days long, a simple S&P 500 trend model, October 2017–October 2026, according to Proflex Research, CTA positioning and trigger levels; −9.54%, gold’s fall in the week to 20 November 2026, to about $3,539, as trends reversed, according to Top Traders Unplugged, week to 20 November 2026; Tuesday data, Friday release, CFTC Commitments of Traders timing, according to Proflex Research, CTA positioning and trigger levels.

**Host:** So the memory aid: A model of a model. Positioning estimates are guesses about rules, not data.

**Host:** Let's move to performance anatomy: convexity, drawdowns and regimes. Trend’s return pattern is a smile against the market: it wins in big moves either way and bleeds in the middle. What is going on underneath?

**Expert:** Plot a trend strategy’s quarterly returns against the equity market’s and you see a smile: positive at both extremes, slightly negative in the middle. That is the profile of a lookback straddle, which buys at the low and sells at the high of a period. It explains everything about CTAs: positive skew, convexity in sustained crises, long flat periods in choppy markets, and losses at sudden reversals. The record matches: 2008 and 2022 were great years; 2011–2018 was a lost decade; March 2023 brought two of the worst days in managed-futures history as bond trends reversed after the collapse of Silicon Valley Bank; 2025 was weak as tariff headlines reversed equities and the dollar; 2026 has been strong until November’s oil and bond reversals.

**Host:** Any finer points?

**Expert:** Positive skew, negative median: most months are small losses or gains; a few months make the year. Investors who redeem after flat stretches miss the payoff, which is the behavioural reason the premium persists. Measure convexity, not correlation: the correlation of trend with equities is near zero on average, but conditional on big equity falls it is negative. Report returns in the worst equity quarters. The 2026 lesson: November’s losses came from oil and bond reversals while gold also fell sharply; even in a good year, reversals cluster.

**Host:** The numbers to remember here: +27.3% / +20.1%, SG Trend and SG CTA in 2022, driven by rates, the dollar and energy, according to AlphaWeek, 2022 CTA index review; 10 and 13 Mar 2023, the two worst daily returns in the history of managed futures, according to HedgeNordic CTA round table, December 2023; +2.39% / +2.81%, SG Trend and BTOP50 in 2025, according to Top Traders Unplugged, December 2025 report; −3.3% in November, SG Trend in November 2026 to the 27th, year to date +10.7%, according to Alternative Fund Insight, November 2026 CTA losses.

**Host:** So the memory aid: Smile, skew, sit through the flat. That is the CTA experience.


## §28 Benchmarking CTAs and performance persistence

**Host:** Part J evaluates CTAs, following the themes of the volume edited by Gregoriou, Karavas, Lhabitant and Rouah: lookback-straddle benchmarks, whether performance persists, survivorship and the life of a fund, fees, risk-adjusted measures beyond the Sharpe ratio, and the role of managed futures in a portfolio.

**Host:** Then there is benchmarking ctas: lookback straddles and trend-following factors. Equity and bond indices explain almost nothing of CTA returns. Option-like trend factors explain a great deal, which makes them the right yardstick. Unpack that for me.

**Expert:** Traditional style analysis regresses a fund’s returns on asset-class indices. For CTAs this fails: their returns are nonlinear in market moves. Fung and Hsieh asked what payoff a perfect trend follower earns. Over a period, a trader who bought at the low and sold at the high (or the reverse) earns the range, max − min, which is exactly the payoff of a lookback straddle. They built primitive trend-following strategy (PTFS) factors from lookback straddles on bonds, currencies, commodities, short rates and equities, and showed these explain CTA returns far better than any index, with the expected smile against market returns. The Gregoriou et al. volume extends this line, including Martellini and Vaissié on building representative CTA benchmarks and chapters on measuring the long-volatility exposure of managed futures. For an investor the lesson is that a CTA’s alpha should be measured against trend factors, and Hurst, Ooi and Pedersen go further: simple time-series momentum across horizons explains most managed-futures returns, leaving little alpha after fees.

**Host:** What would you add from the desk?

**Expert:** Why it works: a trend follower is long after rises and short after falls, so its P&L over a period approximates the range of prices, the payoff of a lookback straddle. Intuition: a straddle is cheap in quiet markets and pays in large moves; that is exactly when trend followers earn. Investor practice: regress on trend factors at several speeds plus carry; the intercept after fees is the true alpha. Many funds show near-zero alpha, consistent with the fee results in E.4. Watch the premium: the straddle has a cost. In years without large moves the factor loses, which explains the long flat periods of trend followers.

**Host:** The numbers to remember here: lookback straddles, PTFS factors explain trend-follower returns better than standard indices, according to Fung and Hsieh, The Risk in Hedge Fund Strategies: Theory and Evidence from Trend Followers, RFS 2001; managed futures, time-series momentum explains returns of large managed-futures funds, according to Alpha Architect on Hurst, Ooi and Pedersen, A Century of Evidence; Gregoriou et al., chapters on CTA benchmarking and long-volatility measurement, according to Gregoriou, Karavas, Lhabitant and Rouah (eds), Commodity Trading Advisors: Risk, Performance Analysis, and Selection, Wiley 2004.

**Host:** So the memory aid: Benchmark a trend follower against a straddle, not a stock index.

**Host:** Next, does cta performance persist?. Short-term persistence exists, but it fades quickly and is weak in the tails. Past returns are poor evidence of future skill. Why does that matter on a desk?

**Expert:** If CTAs had durable skill, last year’s winners would beat last year’s losers. Gregoriou, Hübner and Kooli study CTA performance across 12 categories with a range of models and find that most categories show positive performance and that persistence exists over horizons of about three months but fades over longer horizons, especially in the extreme quartiles. Earlier work by Brorsen and Townsend found small but significant persistence that could be useful for selection. The intuition is that CTA returns are dominated by common trend exposure: in a good trend year almost all trend followers win. Ranking on raw returns therefore ranks mostly on leverage and luck. Persistence in risk (volatility, drawdown behaviour) is much stronger than persistence in returns, so investors should select on process quality, costs, capacity and risk control and expect returns close to the trend factor.

**Host:** What else should I hold on to?

**Expert:** Why returns rarely persist: if most of the variance across managers is luck, rankings reshuffle; only a small skill share survives to the next period. Intuition from the lab: move the skill share to zero and the quartile bars become noise; at 15% the top quartile keeps a modest edge. Selection heuristics: prefer diversified, lower-fee, higher-capacity programmes; avoid choosing on last year’s return; demand long track records (R.4) before attributing skill. Gregoriou et al.: chapters also examine random-walk behaviour and ARMA modelling of CTA returns, finding returns close to unpredictable from their own past.

**Host:** The numbers to remember here: persistence, CTA performance persists in the short term but fades in extreme quartiles, according to Gregoriou, Hübner and Kooli, Performance and Persistence of Commodity Trading Advisors: Further Evidence, JFM 2010; early evidence, small but significant persistence in CTA returns, according to Brorsen and Townsend, Performance Persistence for Managed Futures (chapter 3 of Gregoriou et al.).

**Host:** So the memory aid: Risk persists; returns wander.


## §29 Survivorship and fees

**Host:** Let's move to survivorship, dissolution and the life of a cta. Most CTAs die. Databases that keep only survivors overstate returns by several points a year. What is going on underneath?

**Expert:** Capocci studied a database of 1,892 CTA and hedge funds including 1,350 that had dissolved. Gregoriou, Hübner, Papageorgiou and Rouah examined CTA survival with survival-analysis methods and found that survival time depends on strategy, that larger funds survive longer, and that poor returns and high volatility hasten dissolution. The consequence for research is survivorship bias: if a database only contains living funds, the average return is inflated because the losers have been removed. Backfill bias adds to this: funds join a database after a good start and bring their good early history with them. For an investor the lesson is twofold. First, judge CTA indices by whether they include dead funds and exclude backfilled history. Second, a fund’s probability of survival matters as much as its expected return, because closure usually follows a deep drawdown.

**Host:** Any finer points?

**Expert:** Why it matters: an overstated average makes managed futures look better than an investor could have achieved. Intuition from the lab: with no true skill, survivors look skilled simply because they did not hit the drawdown limit. Practice: use databases with graveyards, drop the first 12–24 months of reported history, and compare with investable indices. Fund design: a strategy that blows up loses its investors before it recovers, so drawdown control (R.5) is a survival requirement, not a preference.

**Host:** The numbers to remember here: 1,892 funds, including 1,350 dissolved funds, according to Capocci, CTA Performance, Survivorship Bias and Dissolution Frequencies (chapter 4 of Gregoriou et al.); survival, larger funds survive longer; poor returns and high risk hasten closure, according to Gregoriou, Hübner, Papageorgiou and Rouah, Survival of Commodity Trading Advisors: 1990–2003, JFM 2005.

**Host:** So the memory aid: The graveyard holds the truth. Count the dead before averaging.

**Host:** Now fees and the economics of managed futures. CTAs have earned meaningful gross returns, but fees absorbed most of them. That is the business case for QIS replication. Walk me through it.

**Expert:** Bhardwaj, Gorton and Rouwenhorst examined CTA returns from 1994 to 2007 and found an average gross excess return of about 5.4% a year but a net excess return of only 85 basis points, statistically insignificant. Their update to 2012 found gross excess returns of 6.1% with net returns still insignificant, and no alpha relative to simple futures strategies. The reason is arithmetic: a 2% management fee and 20% performance fee on a 6% gross excess return take around 3 points, and the asymmetry of the performance fee (paid on gains, not refunded on losses) adds more when returns are volatile. The Gregoriou volume also addresses fees, with chapters that analyse the structure of incentive fees and their impact on investors. This is the commercial logic behind bank QIS trend and carry indices: they deliver the systematic premia at a fraction of the cost, leaving CTAs to justify their fee with genuine alpha such as alternative markets, faster execution, or better risk control.

**Host:** And the details a practitioner adds?

**Expert:** Why it matters: with a modest premium, fees determine whether the investor gets any of it. Intuition for the asymmetry: the performance fee is a call option written by the investor; it is worth more when the fund is more volatile. Bank angle: QIS trend and carry swaps compete directly on fee, transparency and liquidity; structurers explain them as a lower-cost route to the same premium (bank book modules). What alpha can justify fees: niche markets with less competition, better execution (R.3), adaptive risk management and genuinely different signals.

**Host:** The numbers to remember here: 85 bp, net excess return 1994–2007, statistically insignificant, according to Bhardwaj, Gorton and Rouwenhorst, Fooling Some of the People All of the Time, NBER 2008 and RFS 2014; 5.4%, gross excess return 1994–2007, according to Bhardwaj, Gorton and Rouwenhorst, Fooling Some of the People All of the Time, NBER 2008 and RFS 2014; 6.1%, gross excess return to 2012; net still insignificant, according to Bhardwaj, Gorton and Rouwenhorst, Fooling Some of the People All of the Time, NBER 2008 and RFS 2014.

**Host:** So the memory aid: Gross is the premium; net is what the fee leaves.


## §30 Risk-adjusted performance and the portfolio role

**Host:** Which brings us to measuring risk-adjusted performance beyond the sharpe ratio. CTA returns are skewed and fat-tailed. Tail-aware measures such as the modified Sharpe, Omega, Sortino and Calmar ratios tell a fuller story. How should someone new picture that?

**Expert:** The Sharpe ratio assumes returns are normally distributed. CTA returns are not: they tend to have positive skewness (big wins in trending crises) and fat tails. Short-volatility strategies have the opposite profile, steady gains and occasional crashes, and can show deceptively high Sharpe ratios. The Gregoriou volume includes chapters on the modified Sharpe ratio, which replaces standard deviation with a Cornish–Fisher value at risk that adjusts the normal quantile for skewness and kurtosis, and on downside risk measures. The Omega ratio uses the whole distribution: the probability-weighted gains above a threshold divided by the losses below. Sortino uses only downside deviation. Calmar uses maximum drawdown, the measure investors feel most. Eling and Schuhmacher compared 13 measures on hedge funds and found rankings largely similar, but tail-aware measures change the picture for strongly skewed strategies, which is exactly where commodity QIS sleeves (trend versus volatility carry) differ most.

**Host:** What would you add from the desk?

**Expert:** Why it matters: investors are hurt by crashes and long drawdowns, not by symmetric volatility. Intuition for Cornish–Fisher: it bends the normal quantile: negative skew stretches the left tail, excess kurtosis stretches both tails. Commodity QIS contrast: a trend sleeve and a volatility-carry sleeve may have the same Sharpe but opposite skew; the modified Sharpe separates them. Caution: higher moments are estimated with large error; use long samples and treat tail measures as indicative.

**Host:** The numbers to remember here: modified Sharpe, Cornish–Fisher value at risk adjusts for skewness and kurtosis, according to Eling and Schuhmacher, Does the Choice of Performance Measure Influence the Evaluation of Hedge Funds?, JBF 2007; 13 measures, compared on hedge funds; rankings largely consistent, according to Eling and Schuhmacher, Does the choice of performance measure influence the evaluation of hedge funds?, JBF 2007.

**Host:** So the memory aid: Sharpe hides the tail; Cornish–Fisher reveals it.

**Host:** Turning to the role of managed futures in a portfolio. Managed futures cut portfolio volatility without the skew damage of hedge funds, which is why allocators pair them. Where do people get this wrong?

**Expert:** Kat studied what happens when managed futures are added to portfolios of stocks, bonds and hedge funds. Hedge funds reduce volatility but their returns become more negatively skewed and fat-tailed in combination with equities, because they tend to lose in crashes. Managed futures reduce volatility faster and, because trend following is convex, improve skewness instead of damaging it. Kat suggests allocating at least 45–50% of the alternatives bucket to managed futures. The Gregoriou volume adds chapters on CTA selection with contingent-claim methods, Data Envelopment Analysis to rank funds on several criteria at once, time diversification and performance in changing market conditions. Practitioners describe the same idea as crisis alpha: trend strategies earned strong returns in most prolonged equity sell-offs (2000–02, 2008, 2022), although they can lose in sharp V-shaped reversals such as March 2020.

**Host:** What else should I hold on to?

**Expert:** Why it works: convexity means managed futures tend to gain when the market moves far, which is when other portfolio holdings suffer. Intuition from the lab: shifting alternatives from hedge funds to managed futures lowers volatility and pushes portfolio skewness up. Allocator practice: hold managed futures as a strategic sleeve, rebalance mechanically, and size so that multi-year flat periods are tolerable. Data Envelopment Analysis: a ranking method that scores funds on several inputs (risk, drawdown, fees) and outputs (return, skew) together, used in the Gregoriou volume for CTA selection.

**Host:** The numbers to remember here: Kat, managed futures reduce portfolio standard deviation more than hedge funds without the skew and kurtosis side-effects, according to Kat, Managed Futures and Hedge Funds: A Match Made in Heaven (chapter 1 of Gregoriou et al.); crisis performance, trend has performed well in most major crises over a century, according to Alpha Architect on Hurst, Ooi and Pedersen, A Century of Evidence.

**Host:** So the memory aid: Hedge funds dampen; managed futures dampen and convexify.


## §31 Curve factors, positioning and skewness

**Host:** Part K covers advanced strategies: curve factors, positioning and skewness, seasonality, and option-based strategies on skew and term structure.

**Host:** On to curve factors: level, slope and curvature. A futures curve of 24 prices moves mainly in three shapes. Curve strategies trade slope and curvature while staying neutral to level. What does a professional actually watch here?

**Expert:** Principal component analysis of daily changes in a commodity futures curve finds that one factor, the level, explains most variance: all months move together, the front a little more than the back (the Samuelson effect). The second factor, the slope, moves the front against the back and captures changes in inventories and scarcity. The third, curvature, bends the middle against both ends and often reflects seasonal or event-specific tightness. This mirrors Litterman and Scheinkman for government bonds. Three uses follow. Hedging: a desk hedges level with the front contract, slope with calendar spreads and curvature with butterflies. Signals: curve QIS strategies such as optimal roll, calendar-spread carry and curve momentum are bets on slope and curvature, built to be neutral to level so they have little market beta. Risk: decomposing a book into these factors shows hidden concentration, for example many seemingly different calendar spreads that are all the same slope bet.

**Host:** Any finer points?

**Expert:** Why it works: curve shape reflects storage economics (P.2) and hedging pressure (P.3); slope and curvature mean-revert while level wanders. Intuition: most of the risk is level; most of the edge in curve strategies is in slope and curvature, which is why they are run level-neutral. QIS examples: enhanced-roll indices, calendar-spread carry and curve-momentum strategies; their low market beta makes them good diversifiers. Pitfall: factor loadings shift by season and regime; re-estimate them on rolling windows.

**Host:** The numbers to remember here: three factors, level, slope and curvature explain most yield-curve movements, according to Litterman and Scheinkman, Common Factors Affecting Bond Returns, 1991; Schwartz–Smith, two-factor curve models underpin the level and slope structure, according to Schwartz and Smith, Short-Term Variations and Long-Term Dynamics in Commodity Prices, Management Science 2000.

**Host:** So the memory aid: Level, slope, bend: hedge with front, spread, fly.

**Host:** Now for positioning, skewness and other cross-sectional factors. Beyond carry and momentum, hedger positioning and return skewness rank commodities with significant premia. Give me the mechanics.

**Expert:** Several additional cross-sectional factors have been documented in commodity futures. Hedging pressure, measured from the Commitments of Traders report as the net short position of commercial hedgers relative to open interest, predicts returns as P.3 implies: markets where hedgers are most net short pay a higher premium to long speculators. Fernandez-Perez, Frijns, Fuertes and Miffre show that commodities with the most negative past skewness outperform those with the most positive skewness: investors overpay for lottery-like upside (positive skew), consistent with behavioural preferences, so buying negatively skewed and selling positively skewed commodities earns a premium. Other documented factors include liquidity, open-interest growth, inflation beta and the dollar beta. A careful researcher treats each as a candidate to be tested with the honesty of R.4, checks its correlation with carry and momentum, and asks who pays (P.6).

**Host:** And the details a practitioner adds?

**Expert:** Why skewness works: investors pay up for the chance of a big upside move, so positively skewed assets are overpriced and earn less. Intuition for positioning: when producers rush to hedge, they push futures below expected spot; the speculator who takes the other side is paid. Overlap: many factors correlate with carry; test each one’s marginal contribution after carry, momentum and basis-momentum. Data caution: the Commitments of Traders report is weekly and delayed, and categories are imperfect; use it as a slow signal.

**Host:** The numbers to remember here: skewness factor, low-skew commodities outperform high-skew commodities, according to Fernandez-Perez, Frijns, Fuertes and Miffre, The skewness of commodity futures returns, JBF 2018; hedging pressure, net hedger positions predict commodity returns, according to Boons and Porras Prado, Basis-Momentum, JF 2019.

**Host:** So the memory aid: Follow the hedgers; sell the lottery tickets.


## §32 Seasonality and option-based strategies

**Host:** Then there is seasonality strategies. Commodity returns and curves follow the calendar. Seasonality in returns has weakened, but combining it with other signals still adds value. Unpack that for me.

**Expert:** Natural gas, heating oil, gasoline, grains, livestock and power all have seasonal demand or supply. Seasonality appears in two forms. Curve seasonality is reliable and priced: winter gas futures trade above summer gas, and that shape must be removed from carry (Q.4). Return seasonality, the tendency for a commodity to earn higher returns in the same calendar month as in past years, was documented by Keloharju and co-authors across asset classes and in commodities. Li, Liu, Miao and Tse (2024) find that commodity return seasonality has weakened in recent decades, but that combining seasonality with other signals still produces significant returns. The economic logic is hedging-pressure timing: producers hedge at harvest or before peak production, consumers before peak demand, and the premium paid concentrates in those months. A careful seasonal strategy avoids overfitting by using long histories, few parameters and cross-sectional ranking.

**Host:** What would you add from the desk?

**Expert:** Why it works: hedging demand clusters in particular months, so the risk premium does too. Intuition: the curve already prices the expected seasonal swing; only the premium around it is tradable. Overfitting danger: 12 months × many markets makes it easy to find spurious patterns; demand t > 3 (R.4) and economic stories. Use: as a tilt on carry and trend, not a standalone strategy.

**Host:** The numbers to remember here: return seasonality, weakened in recent decades; combined strategies still work, according to Li, Liu, Miao and Tse, Return Seasonality in Commodity Futures, IREF 2024.

**Host:** So the memory aid: Price the calendar into the curve; trade only what is left.

**Host:** Next, option-based commodity strategies: skew, term structure and dispersion. Beyond selling at-the-money volatility, QIS desks harvest skew, the volatility term structure and dispersion across commodities. Why does that matter on a desk?

**Expert:** Commodity option markets have characteristic shapes. Crude oil usually has put skew: producers buy downside protection and supply shocks can collapse prices. Natural gas, grains and some metals often have call skew: weather and shortages create upside spikes, and consumers buy calls. The term structure of implied volatility usually slopes down for front-heavy markets (the Samuelson effect, P.4), so far options are cheaper per year than near ones. Strategies built on these features include skew trades (sell the expensive wing, buy the cheap one or hedge with the underlying), calendar volatility spreads (sell front volatility, buy back volatility when the term structure is too steep), and dispersion (sell volatility on an index such as a commodity basket, buy volatility on its components when implied correlation is high). Each earns a premium for providing insurance or liquidity, and each has a characteristic failure mode: a gap move in the sold wing, a front-month spike, or a correlation surge in a crisis.

**Host:** What else should I hold on to?

**Expert:** Why it works: hedgers buy the wing they fear, and dealers charge for gap risk they cannot hedge. Intuition for the term structure: near contracts carry short-term shocks; selling front volatility harvests the premium paid for that shock protection. Risk management: cap the sold wing with further out-of-the-money options, stagger maturities and avoid scheduled events such as OPEC meetings and USDA reports. Bank angle: these strategies are packaged as QIS volatility indices and sold to insurers and pensions seeking yield; the bank hedges the residual risk on its options book.

**Host:** The numbers to remember here: variance risk premium, negative in crude oil and natural gas, according to Trolle and Schwartz, Variance Risk Premia in Energy Commodities; variance swaps, synthetic variance swap rates from option strips, according to Carr and Wu, Variance Risk Premiums, RFS 2009.

**Host:** So the memory aid: Oil fears the floor, gas fears the ceiling. Sell the expensive wing, hedge the gap.


## §33 How banks build, sell and hedge commodity QIS

**Host:** Part L is the bank QIS book: how banks build, sell and hedge these indices, three full trade dossiers with rationale, term sheet, accounting for client and bank, regulation and risk, and then the capital and accounting rules for the whole business.

**Host:** Now how banks build, sell and hedge commodity qis. A QIS desk is a factory: research designs the index, structuring wraps it, sales places it, trading hedges it and the index team publishes it. Walk me through it.

**Expert:** Banks such as JPMorgan, Goldman Sachs, Morgan Stanley, Citi, BNP Paribas, Société Générale, Barclays, UBS and Macquarie run commodity QIS platforms with dozens to hundreds of indices. The bank writes a rulebook, acts as index sponsor (often with an independent calculation agent), and sells exposure mainly through total return swaps that pay the index excess return minus a fee. The trading desk hedges by executing the index’s futures and options trades, often at or near the index’s own execution assumptions, and earns the fee plus any execution improvement. Revenue is recurring and capital-light compared with flow trading, which is why banks have invested in QIS. The risks are hedge slippage, model and conduct risk (the bank is sponsor and hedger), and clients who leave after a bad year.

**Host:** And the details a practitioner adds?

**Expert:** How the bank makes money: a running index fee (for example 0.3–1.0% a year depending on complexity), embedded execution costs written into the rulebook, financing spread on total return swaps, and option premium on structured wrappers. Hedging to the rulebook: if the index assumes execution at settlement price, the desk trades at settlement; any slippage against the assumption is the bank’s P&L, positive or negative. Conflict management: the sponsor must not change rules to benefit the hedge book; changes go through an index committee and are disclosed to clients.

**Host:** The numbers to remember here: commodities and QIS, banks repricing commodity and QIS talent as revenues grow, according to Bayes Group on bank commodities and QIS.

**Host:** So the memory aid: Design, wrap, place, hedge, publish. Five desks, one product.


## §34 Trade dossier Q1: a pension buys a multi-factor carry index

**Host:** Which brings us to trade dossier q1: a pension buys a multi-factor carry index. The classic institutional trade: a long-short commodity risk premia index on a total return swap, sized for diversification. How should someone new picture that?

**Expert:** A pension wants commodity returns that do not depend on the commodity cycle and that diversify equities and bonds. Long-only commodities gave volatile returns and long losses in contango. The bank proposes a market-neutral blend of carry, momentum and basis-momentum sleeves at 8% volatility, delivered as a two-year excess-return swap. The dossier walks through the terms, flows, accounting on both sides, regulation, hedging and what can go wrong.

**Host:** The numbers to remember here: 8% target volatility, illustrative index design for Q1 (fictional client).

**Host:** Let's open the trade file for Q1: Nordvik Pension Fund: $300m commodity risk premia index swap. Why does the client do this?

**Expert:** Nordvik, a Nordic defined-benefit pension, holds 2% in long-only commodities and is unhappy with the drawdowns and contango drag. Its board wants a return stream with low correlation to equities and bonds and no dependence on the commodity cycle. The bank proposes a market-neutral blend of carry, cross-sectional momentum and basis-momentum at an 8% volatility target. Large pension, AA-equivalent credit, investing through a segregated mandate with an ISDA and credit support annex. Treats the swap as part of its diversifying-return bucket. Sophisticated: will ask for the rulebook, backtests from launch date only and a fee breakdown.

**Host:** What does the term sheet say?

**Expert:** Trade date: 16 Dec 2026. Index: Bank Commodity Risk Premia 8% Index (fictional): carry 40%, cross-sectional momentum 30%, basis-momentum 30% of risk; 24 commodities; monthly rebalance; volatility target 8% with 2.5x leverage cap. Return type: Excess return. Notional: $300m. Tenor: Two years, monthly resets; client may terminate on 5 business days’ notice. Client pays: Index fee 0.50% a year, accrued daily; negative index performance. Client receives: Positive index performance. Embedded costs: Rebalance and roll costs deducted in the index level per the rulebook (about 0.30% a year in backtest). Collateral: Daily variation margin in cash; initial margin under uncleared margin rules if thresholds are exceeded. Disruption: Market disruption fallback, index suspension and calculation-agent discretion clauses. Documentation: 2002 ISDA, 2016 credit support annex, index rulebook incorporated by reference. At each monthly reset the bank pays the pension the percentage change in the index level times $300m if positive, and the pension pays the bank if negative; the fee accrues daily and is netted. Notional resets monthly to keep exposure fixed. The bank hedges by holding the futures portfolio the rulebook prescribes, rebalancing on the index dates at the index’s assumed execution prices.

**Host:** And how does each side account for it?

**Expert:** On the client side: Under IFRS 9 the swap is a derivative at fair value through profit or loss; under IAS 26 the plan reports investments at fair value. No hedge accounting, because it does not hedge a specific liability. Under US GAAP (ASC 815 or ASC 960 for plans) the result is the same. Fair-value level 2 because the index level is observable. On the bank side: The swap and its futures hedges sit in the trading book at fair value. Fee income is recognised through the swap’s fair value over time; execution better than the index assumption is trading profit. Index administration costs are expenses. If the index were bespoke with no observable level, the bank would defer day-one profit (IFRS 9 B5.1.2A).

**Host:** Regulation and risk?

**Expert:** Uncleared margin rules for the swap; EU Benchmarks Regulation for the index administrator; CFTC position limits on the hedge futures, aggregated across all bank indices; FRTB standardised approach for the residual commodity delta and curvature, with look-through to constituents; SA-CCR exposure with commodity add-on and CVA capital on the pension; large-exposure limits. On risk: Delta is hedged to the rulebook, so residual risks are execution slippage against assumed prices, roll timing differences, crowding at rebalance dates and the cost of rebalancing the volatility target after spikes. The desk monitors open interest in each constituent to stay within capacity. And what can go wrong: A recession collapses backwardation and the carry sleeve suffers a textbook carry crash; the pension terminates after six bad months and the bank unwinds at once, paying wide spreads in thin markets. A data error in a constituent price misstates the index for a day and triggers a client complaint and a benchmark incident report.

**Host:** So the memory aid: Neutral, diversified, swap-wrapped. The pension trade in three words.


## §35 Trade dossier Q2: an insurer buys a trend index with volatility control

**Host:** Turning to trade dossier q2: an insurer buys a trend index with volatility control. Insurers and private banks buy trend as crisis insurance with positive expected return, often in a note with capital protection. Where do people get this wrong?

**Expert:** A European insurer wants an allocation that tends to make money when equities and credit fall over weeks, without the cost of buying equity puts. The bank offers a multi-asset trend index (with commodities about a third of risk) at 10% volatility, wrapped in a five-year note with 90% capital protection for a private-bank tranche and an unfunded swap for the insurer’s own book. The dossier shows both wrappers.

**Host:** The numbers to remember here: 10% target volatility, illustrative index design for Q2 (fictional client).

**Host:** Let's open the trade file for Q2: Alpenrück Versicherung: €200m trend index swap and a €50m capital-protected note. Why does the client do this?

**Expert:** Alpenrück, a German insurer, wants assets that make money when equities and credit fall over weeks, without paying for equity puts that bleed premium. Trend following has historically delivered positive returns in most large 60/40 drawdowns. The bank offers its Multi-Asset Trend 10% Volatility Target Index (commodities about a third of risk) as an unfunded swap for the insurer’s own book, and a five-year 90% capital-protected note on the same index for the insurer’s private-bank distribution partner. Insurer regulated under Solvency II, reporting under IFRS 17 for liabilities and IFRS 9 for assets. The note investors are high-net-worth private-bank clients classified as professional or elective professional under MiFID II.

**Host:** What does the term sheet say?

**Expert:** Trade date: 16 Dec 2026. Index: Multi-Asset Trend 10% VT Index (fictional): EWMAC speeds 8/32 to 64/256 across 80 futures; daily rebalance with buffers; volatility target 10%, leverage cap 4x. Swap notional: €200m, excess return, three years, fee 0.75% a year. Note size: €50m, five years, issued by the bank. Note pay-off: 90% of capital at maturity plus 180% participation in any index rise above the initial level. Note pricing: Zero-coupon at about 2.5%: 90 ÷ 1.025^5 ≈ 79.5% of par; remaining 20.5% buys a five-year at-the-money call on the excess-return index (about 8.9% of notional undiscounted at 10% volatility over five years, about 7.9% after discounting at 2.5%) at 180% participation, 1.8 × 7.9% ≈ 14.2%, leaving about 6.3% for distribution and issuer margin. Collateral (swap): Daily variation margin, euro cash. Disruption: Index suspension, substitution of constituents, early redemption at fair value in extraordinary events. On the swap, monthly settlement of index performance minus fee. On the note, investors pay €50m on issue; the bank invests the zero-coupon portion in its own funding and hedges the call by dynamically trading the index (delta hedging the option against index futures). At maturity investors receive 90% plus 1.8 times any positive index return.

**Host:** And how does each side account for it?

**Expert:** On the client side: Insurer: the swap is a derivative at fair value through profit or loss under IFRS 9. Note investors: a structured note fails the solely-payments-of-principal-and-interest test, so it is measured at fair value through profit or loss in full. Solvency II: the insurer looks through the index where possible; commodity exposure falls under the type 2 equity shock (49% plus the symmetric adjustment) if look-through is not possible. On the bank side: Bank as issuer designates the note at fair value through profit or loss (fair value option), presenting own-credit changes in other comprehensive income under IFRS 9 5.7.7. The embedded call and the swap are hedged in the trading book. Long-dated index volatility may be a level 3 input, which defers day-one profit.

**Host:** Regulation and risk?

**Expert:** MiFID II product governance and target market; PRIIPs key information document for the note; EU Benchmarks Regulation for the index; uncleared margin rules for the swap. Capital: FRTB vega and curvature on the sold call, delta on the hedge, default-risk charge on any credit hedges; SA-CCR and CVA on the insurer. On risk: The bank is short a five-year call on a volatility-targeted index. Volatility targeting keeps realised index volatility near 10%, so vega is more stable than on a raw index, but gap risk remains: a one-day reversal before the target adjusts can produce realised volatility far above 10%. The desk hedges vega with index options where available and holds a reserve for gap risk. And what can go wrong: A sudden reversal such as March 2023 produces losses on the swap just as equity markets wobble, the opposite of what the insurer bought; the board questions the allocation. On the note, falling rates raise the zero-coupon cost for future issues and cut participation; mis-selling claims if investors did not understand that 10% of capital is at risk.

**Host:** So the memory aid: Trend as insurance that pays you to hold it, most years.


## §36 Trade dossier Q3: a hedge fund buys commodity volatility carry

**Host:** On to trade dossier q3: a hedge fund buys commodity volatility carry. Hedge funds buy single-sleeve QIS to rent a bank’s execution of an options strategy they could not run cheaply themselves. What does a professional actually watch here?

**Expert:** A multi-strategy hedge fund wants the commodity variance risk premium as a sleeve, diversified away from equity volatility. Running daily delta hedges on dozens of commodity options is operationally heavy, so it buys a bank’s commodity volatility-premium index on a swap. The bank carries the options and hedges inside its flow book. The dossier covers the vega-based design, the tail controls and the margin terms.

**Host:** The numbers to remember here: $25m vega notional equivalent, illustrative sizing for Q3 (fictional client).

**Host:** Let's open the trade file for Q3: Harbourline Capital: commodity volatility premium index swap. Why does the client do this?

**Expert:** Harbourline, a multi-strategy hedge fund, runs equity volatility selling and wants a less correlated volatility premium. Commodity variance premia are significant in energy, metals and grains, and the tail events (cold snaps, droughts, supply shocks) are not equity crashes. Running daily delta hedges on dozens of option positions is operationally heavy, so it rents the bank’s index. Hedge fund with $15bn assets, prime-brokered, in scope for initial margin. Sophisticated user of volatility products; will negotiate the independent amount and termination rights.

**Host:** What does the term sheet say?

**Expert:** Trade date: 16 Dec 2026. Index: Commodity Volatility Premium Index (fictional): sells one-month at-the-money straddles on WTI, Brent, gold, copper, corn and soybeans; sells one-month puts and buys 15-delta calls on natural gas; daily delta hedge at settlement. Sizing: Equal vega per commodity; index scaled so that a one-volatility-point move across all legs equals about 0.25% of notional. Notional: $100m excess return; three years; monthly settlement. Fee: 1.00% a year plus option bid-offer embedded in the index level. Event rule: No new options sold within two days of OPEC meetings, USDA WASDE or expiry. Tail control: Exposure cut by half when one-month implied volatility rises 50% above its three-month average. Margin: Variation margin daily; independent amount 15% of notional; regulatory initial margin under the standard schedule or SIMM. Each month the index level reflects option premiums collected, delta-hedge P&L and option settlement. The bank pays or receives index performance on $100m. Because the fund is short volatility through the swap, the bank is long volatility, which it either sells in the listed options market or keeps to offset the short volatility it has from producer and consumer hedges (Volumes IV and V collars and calls).

**Host:** And how does each side account for it?

**Expert:** On the client side: The fund is an investment entity measuring all positions at fair value through profit or loss (IFRS 10 and IFRS 9, or ASC 946 under US GAAP). The swap is level 2 if the index is published daily. On the bank side: The bank’s long volatility from the swap and its hedges sit in the trading book at fair value; recycling client volatility against hedger flow reduces net vega and can release capital. The fee is earned through fair value over time.

**Host:** Regulation and risk?

**Expert:** Uncleared margin rules (initial and variation margin); EU Benchmarks Regulation; CFTC position limits on hedging futures. Capital: FRTB delta, vega and curvature charges across commodity buckets; SA-CCR with option delta adjustments; CVA with wrong-way risk because the fund’s losses and the bank’s exposure peak together in a volatility spike. On risk: Main risks are gap risk on the bank’s side if it does not fully hedge, liquidity in options on smaller commodities, and wrong-way counterparty risk. Desk limits cap net vega per commodity bucket and stress the book for a 2018-style natural gas spike and a 2022-style nickel halt. And what can go wrong: A cold snap and a supply shock arrive together: gas and oil volatility double, the index loses a year of premium in a week, the fund meets margin calls and may default exactly when the bank’s exposure is largest. The tail control helps only after the first leg of the spike.

**Host:** So the memory aid: Rent the option factory. The fund buys the premium, the bank keeps the plumbing.


## §37 Accounting, regulation and capital for commodity QIS

**Host:** Now for accounting, regulation and capital for commodity qis. A QIS swap is simple to describe and complex to book: fair value, level 3 inputs, benchmark rules and FRTB capital all apply. Give me the mechanics.

**Expert:** For the client, an index swap is a derivative at fair value through profit or loss under IFRS 9 or ASC 815; hedge accounting is rarely available because the index is not hedging a specific exposure. For the bank, the swap and its futures and options hedges are fair-valued in the trading book; day-one profit is recognised only when inputs are observable, and bespoke indices with thin histories can push valuation to level 3. Regulation stacks up: uncleared margin rules for the swap, EU Benchmarks Regulation for the index, suitability and product governance for retail notes (PRIIPs key information documents in Europe), CFTC position limits for the hedges, and FRTB market-risk capital for the residual exposures, with SA-CCR and CVA for counterparty risk.

**Host:** And the details a practitioner adds?

**Expert:** FRTB treatment: under the standardised approach, a commodity index can be looked through to its constituents or treated as a single position; look-through usually gives lower capital for diversified indices. Under internal models, the index’s risk factors must pass the risk-factor eligibility test. Benchmark governance: an index used to determine amounts payable under a financial contract is a benchmark under the EU Benchmarks Regulation. The administrator needs authorisation or registration, a methodology, an oversight function and a code of conduct for contributors. Position limits: the bank’s hedge counts towards CFTC federal spot-month limits for the 25 referenced contracts; large commodity QIS books need limit monitoring across all indices that share a contract.

**Host:** The numbers to remember here: IFRS 9 / ASC 815, derivatives at fair value through profit or loss (from the primer); 18%, SA-CCR supervisory factor for oil and gas, metals, agriculture and other commodities; electricity is 40% (Basel CRE52).

**Host:** Give me the accounting matrix in one breath.

**Expert:** Q1 risk premia swap (pension): the client books derivative at fair value through profit or loss (IFRS 9, IAS 26; ASC 815 or 960); the bank books swap and futures hedges at fair value in the trading book; fee through fair value. Q2 trend swap (insurer): the client books fair value through profit or loss; Solvency II type 2 equity if no look-through; the bank books trading-book fair value; CVA on the insurer. Q2 capital-protected note (investor): the client books whole instrument at fair value through profit or loss (fails the cash-flow test); the bank books issued note at fair value option; own credit in OCI; embedded call hedged. Q3 volatility premium swap (hedge fund): the client books investment entity at fair value (IFRS 10 or ASC 946); the bank books long volatility at fair value; offsets hedger short volatility. Index sponsor fees: the client books embedded in index level or swap spread; the bank books revenue through derivative fair value over time. Bespoke index with thin data: the client books level 3 disclosure if inputs unobservable; the bank books day-one profit deferred until inputs observable. Fund or ETF tracking an index: the client books units at net asset value; the bank books if the bank is swap counterparty to the fund, as Q1.

**Host:** So the memory aid: Fair value, benchmark rules, margin, capital. Four boxes before you sign.


## §38 Crises and lessons, 2008 to 2026

**Host:** Part M covers six crises, from 2008 to the 2026 reversals, and ends with a fact sheet of every strategy in the chapter.

**Host:** Then there is 2008: index money, the crash and crisis alpha. 2008 was the year commodity indices peaked and collapsed, and the year trend followers became famous. Unpack that for me.

**Expert:** The commodity super-cycle drew record index money into long-only commodity swaps and ETFs. When the global financial crisis hit demand, prices collapsed, inventories built, curves flipped into contango and carry strategies suffered their textbook downturn. Trend followers had turned short commodities and equities and long bonds during the year and delivered their most famous result. The episode set three lessons that commodity QIS still follows: long-only beta needs roll management, carry crashes in recessions, and time-series trend is the natural hedge for both.

**Host:** The numbers to remember here: all positive, every CTA in the SG database in 2008, according to The Hedge Fund Journal, Managed futures in 2008; Sep 2008, CFTC staff report on swap dealers and index traders, according to CFTC staff report on swap dealers and index traders, 2008.

**Host:** So the memory aid: Index in, crash out, trend paid.

**Host:** Next, 2018: optionsellers and the natural gas call. A commodity adviser sold naked natural gas calls into winter. One spike wiped out the clients. Why does that matter on a desk?

**Expert:** OptionSellers.com, a Florida-based commodity trading adviser, sold out-of-the-money natural gas call options for clients to collect premium, a pure volatility carry trade on the wrong wing. In November 2018 natural gas prices spiked on cold weather and short covering, the calls went deep in the money, accounts were liquidated by the clearing firm INTL FCStone, and many clients lost more than their account balances. Its founder posted a tearful apology. The episode is the cleanest example of the O.1 rule: in natural gas the variance premium behaves like a short call, so selling calls is selling the fat tail.

**Host:** The numbers to remember here: Nov 2018, OptionSellers accounts liquidated after natural gas volatility, per its clearing firm, according to Reuters on OptionSellers.com, 19 Nov 2018; unhedged, the firm had piled into natural gas derivatives without hedging against steep losses, according to CNBC on the OptionSellers natural gas bet.

**Host:** So the memory aid: Never sell the wing that spikes. In gas, that is the call.

**Host:** Let's move to april 2020: negative wti and the roll. On 20 April 2020 the May WTI contract settled below zero. Index and ETF roll rules were rewritten within weeks. What is going on underneath?

**Expert:** The pandemic collapsed oil demand, Cushing storage filled, and on the penultimate trading day of the May 2020 contract there were no buyers able to take delivery. The contract settled at about minus $37.63. Researchers and the CFTC have studied the role of index and ETF rolls, the absence of arbitrage capital and storage constraints; academic work disputes claims that index trackers caused the event, since the largest ETF had rolled earlier. The QIS lessons were practical: rulebooks added negative-price fallbacks, exchanges switched pricing models to allow negative values, products moved to deferred contracts, and every QIS desk re-checked which contract its index holds near expiry.

**Host:** The numbers to remember here: 20 Apr 2020, arbitrage breakdown in WTI futures on the penultimate day of the May contract, according to CFTC study of 20 April 2020 in WTI; contested, evidence that index trackers caused negative prices is weak, according to Fernandez-Perez, Fuertes and Miffre on negative WTI.

**Host:** So the memory aid: Expiry plus full tanks equals negative prices. Roll early when storage is full.

**Host:** Now march 2022: nickel and the halted market. The LME cancelled trades after nickel more than doubled in a day. Rulebooks met a market that stopped. Walk me through it.

**Expert:** On 7–8 March 2022 a short squeeze in LME nickel, linked to a large producer hedge position, pushed prices above $100,000 a tonne. The LME halted trading and cancelled trades from the morning of 8 March, and later introduced daily price limits. For QIS the lesson was market disruption: indices referencing LME nickel needed fallback pricing, short-volatility strategies faced gap risk that no delta hedge could manage, and trend models recorded a price path that partly never happened. Disruption clauses, valuation fallbacks and the right to suspend rebalancing are now standard rulebook reading.

**Host:** The numbers to remember here: above $100,000, LME nickel before the halt and cancelled trades, 8 March 2022, according to Reuters on the LME nickel halt, 8 Mar 2022.

**Host:** So the memory aid: When the exchange stops, the rulebook speaks.

**Host:** Which brings us to 2023 and 2025: reversals that hurt trend. Trend’s weakness is the sudden turn. March 2023 and spring 2025 delivered two. How should someone new picture that?

**Expert:** After the record 2022, CTAs were heavily short bonds. When Silicon Valley Bank failed in March 2023, bonds rallied violently, and 10 and 13 March 2023 became the two worst days in managed-futures history. Trend recovered later in 2023 but the year and 2024 were weak overall. In 2025, sharp reversals around tariff announcements hit equity and currency trends; the year ended with the SG Trend Index up only 2.39% against an S&P 500 up almost 18%. Commentators asked whether trend was broken; the century evidence says such stretches are normal, and the November 2026 oil and bond reversals were another reminder.

**Host:** The numbers to remember here: two worst days, 10 and 13 March 2023 in managed-futures history, according to HedgeNordic CTA round table, December 2023; monthly losses, among the worst since the industry’s indices began, after the SVB turmoil, according to Hedgeweek, CTAs caught out by bond market turmoil; +2.39% versus +17.89%, SG Trend versus S&P 500, 2025, according to Top Traders Unplugged, December 2025 report; hero to villain, trend-following debate after 2023–25, according to Capstone, From hero to villain.

**Host:** So the memory aid: Trends end in a day; trend followers learn it in a week.

**Host:** Turning to 2024: cocoa, the trend that broke the market. Cocoa almost tripled in 2024 to above $12,000 a tonne. Trend followers won, hedgers were margin-called and liquidity vanished. Where do people get this wrong?

**Expert:** Poor West African harvests created the worst cocoa deficit on record. Prices rose from about $4,000 to above $12,000 a tonne by December 2024. Long trend positions made money, but exchange margins soared, chocolate makers and traders struggled to fund hedges, open interest fell and the market became thin and gappy. For a CTA, cocoa is the textbook commodity super-trend; for a QIS desk it shows the capacity problem: volatility targeting cuts positions as volatility explodes, and position limits and margin bind long before the trend ends.

**Host:** The numbers to remember here: above $12,000 a tonne, cocoa record, 18 December 2024; futures almost tripled during the year, according to BNN Bloomberg on cocoa above $12,000.

**Host:** So the memory aid: A great trend in a thin market is a liquidity event.


## §39 Market macro, microstructure and the strategy fact sheet

**Host:** On to the commodity strategy fact sheet. Every commodity QIS and CTA sleeve on one page: signal, payer, rebalance, capacity and the regime that hurts it. What does a professional actually watch here?

**Expert:** This fact sheet is the desk’s cheat sheet. For each strategy family it lists the signal, who pays the premium, how often it trades, how much money it can absorb and when it loses. Use it to read a bank QIS term sheet in minutes, to explain a CTA month to a committee, or to design a blend whose sleeves fail at different times.

**Host:** Any finer points?

**Expert:** Read a term sheet in this order: index rules (universe, signal, weights), volatility target and leverage cap, embedded costs, fee, disruption clauses, termination rights. Diversify failure modes: carry fails in recessions, momentum and trend at turns, value in long trends, volatility carry in spikes, flow strategies when crowded. A good blend never has all five failing together. Macro and microstructure links: macro regimes (inflation, growth, the dollar) set which premia pay; microstructure (rolls, settlement windows, positioning) sets how much of the paper return survives execution.

**Host:** The numbers to remember here: 5–14% and 1–3%, spot and term premia from characteristic sorts, according to Szymanowska et al., An Anatomy of Commodity Futures Risk Premia, JF 2014; every decade since 1880, trend following positive, according to AQR, A Century of Evidence on Trend-Following.

**Host:** Let's put real numbers on it. A three-sleeve blend in a recession year.

**Expert:** Carry −10%, trend +15%, value +2%, each sleeve at 10% volatility, average correlation about 0. Equal-risk blend return = (−10 + 15 + 2) ÷ 3 = +2.3%, at blend volatility of about 10% ÷ √3 ≈ 5.8% before re-scaling; scaled to 8% volatility, about +3.2%. The carry crash is absorbed by trend. Illustrative.

**Host:** So the memory aid: Signal, payer, rebalance, capacity, pain. Five columns for every strategy.


## Recap

**Host:** Let's finish with the ten numbers to carry in your head.

**Expert:** The SG Trend Index up 10.7 per cent in 2026 to the 27th of November, after a 3.3 per cent loss in November. Up 27.3 per cent in 2022, the best year for the SG CTA Index since 2000. The S and P GSCI rolls on the fifth to ninth business days at 20 per cent a day, the Bloomberg Commodity Index on the sixth to tenth. A Turtle unit is 1 per cent of equity per N, with a 2N stop and up to four units. Carver-style forecasts average an absolute 10 and are capped at 20, with a forecast scalar of about 4.1 for the 16 over 64 speed. Hurst, Ooi and Pedersen found trend positive in 8 of the 10 largest 60/40 drawdowns since 1880. Szymanowska and co-authors put spot premia at 5 to 14 per cent a year against term premia of 1 to 3. Front-running the index roll earned a Sharpe ratio of up to 4.39 between 2000 and 2010. WTI settled at minus 37 dollars 63 on the 20th of April 2020. And the 10th and 13th of March 2023 were the two worst days in managed-futures history.

**Host:** And the ways systematic strategies break people?

**Expert:** Four patterns. Selling insurance without sizing for the tail: OptionSellers in natural gas in November 2018. Crowded rolls and expiry traps: the United States Oil Fund and retail products into negative WTI in April 2020. A market that stops trading: the London Metal Exchange cancelling nickel trades in March 2022, which broke the assumption that a stop is always executable. And sharp reversals: trend followers short bonds into the Silicon Valley Bank rally in March 2023. Each is a design failure, not bad luck: a missing cap, a predictable flow, a liquidity assumption, or a single speed.

**Host:** If you remember one sentence from today?

**Expert:** Name the payer, scale to risk, cap the tail, count the cost, and blend speeds and premia so that no single regime can break you.

**Host:** Thanks for listening. Use the QIS desk on the dashboard to drill the calculators and revision cards, and the primer and deck for the detail.
