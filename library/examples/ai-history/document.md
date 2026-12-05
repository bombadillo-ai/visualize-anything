# A short history of AI: from Ada to AlphaGo, and then the words

*The written document for this example piece: a short history of AI, adapted from a narrated script and rewritten to stand on its own for a reader who hasn't seen the video: no presenter, no guest, no jokes that need the video. The script's closing tip about the apps is left out, because it isn't history.*

---

Today's AI didn't start with ChatGPT. It didn't even start with computers. Its story runs about two hundred years, and it has a twist: the most important chapter isn't about words at all. It's about games.

## 1843: a machine that could only do what it was told

The story starts in London in 1843, with **Ada Lovelace**, the daughter of the poet Lord Byron. Her friend **Charles Babbage** had designed the **Analytical Engine**: a giant calculator made of brass gears, fed with punched cards. It was never built.

Ada wrote notes on how it would work, including a step-by-step routine for working out a tricky series of numbers. It's often called **the first computer program**. She saw further than that, too: a machine like this could work with more than numbers, even music. But she also wrote: *"The Analytical Engine has no pretensions whatever to originate anything. It can do whatever we know how to order it to perform."* In other words, it could only do what we tell it to.

Hold that thought. It comes back at the end.

## 1950 to 1956: "Can machines think?"

About a hundred years later, in 1950, **Alan Turing**, the code breaker, wrote a paper that opens with one question: *can machines think?* Instead of arguing about it, he proposed a game. If you're chatting with a machine and you can't tell it from a person, does it matter? He called it **the imitation game**.

In 1956, a group of researchers spent a summer workshop at **Dartmouth College** and gave the field its name: **artificial intelligence**. They hoped to make real progress in one summer. What came next was hype, a long winter, and a comeback.

## 1958 to 1969: the perceptron, and the winter

In 1958, **Frank Rosenblatt** built the **perceptron**, a machine that learns. It looks at a marked card and makes a guess. When the guess is wrong, it nudges a few dials, called **weights**, so that next time it's a bit less wrong. That is machine learning, in one sentence.

The New York Times reported that the Navy expected it to walk, talk, see and write. What it could actually do was tell left from right.

In 1969, a famous book, *Perceptrons*, showed how little a single layer of dials could do. The money dried up and the field froze. This became known as **the AI winter**.

## 1986: blame, passed backwards

The fix: one layer of dials isn't enough. You need **lots of layers**, stacked up. But when the stack gets an answer wrong, which dial do you blame?

The answer, made famous in 1986, is called **backpropagation**. You send the error backwards through the stack, and every dial gets a tiny nudge in proportion to how much it was to blame. Do that millions of times and the stack learns. That is **deep learning**. "Deep" just means lots of layers.

## 2012: a contest that changed the sport

Deep learning still needed two things: lots of examples, and lots of computing. In 2012, both showed up.

The examples came from a contest called **ImageNet**: over a million labelled photos in a thousand categories. Is it a cat? A canoe? A cheeseburger? A team from Toronto entered a deep network called **AlexNet**, trained on two **graphics cards**, the chips made for video games.

| Entry | Error rate (lower is better) |
|---|---|
| AlexNet | about 15% |
| The next best | about 26% |

That wasn't a win so much as a different sport. Suddenly everybody wanted graphics chips. They still do.

## The twist: games

### 2013: old Atari games, with no rules

In 2013, a London lab called **DeepMind** taught a computer to play old Atari games such as Pong and Breakout. Nobody told it the rules. It didn't know what a paddle or a ball was. It got only the pixels on the screen, the score, and one goal: **make the score go up**.

At first it was hopeless. It twitched and missed everything. But every point taught the dials a little something. After enough games it started returning the ball, then winning. In Breakout it found a trick nobody had taught it: dig a tunnel through the side of the wall and let the ball do the work up top.

This is **reinforcement learning**: a goal, a score, and lots of tries.

### 2016: Move 37

Same idea, much bigger game: **Go**, played with black and white stones, with more possible positions than there are atoms in the universe. You can't look it all up.

In March 2016, in Seoul, DeepMind's **AlphaGo** played **Lee Sedol**, one of the best players in the world. In game two it played **move 37**. The commentators thought it might be a mistake; a human would play it about one time in ten thousand. It wasn't a mistake. AlphaGo won the match **four games to one**.

Then DeepMind built a version, **AlphaGo Zero**, that never saw a single human game. It just played itself, from scratch, and it beat the old AlphaGo **a hundred games to nothing**.

## 2017 to today: then, the words

In 2017, a team at Google published a paper called *Attention Is All You Need*. It described the **transformer**: a design that's very good at reading a whole passage at once and working out which words matter to which.

OpenAI took the transformer and gave it the simplest goal imaginable: **guess the next word**. Add a huge amount of text and a lot of graphics chips, and you get **GPT** (2018), then GPT-2 (2019) and GPT-3 (2020). In November 2022 came **ChatGPT**; today it's on GPT-6.2. **Claude**, from Anthropic, grew up on the same idea.

| Year | What happened |
|---|---|
| 1843 | Ada Lovelace's notes on the Analytical Engine |
| 1950 | Turing asks "Can machines think?" |
| 1956 | Dartmouth names the field |
| 1958 | The perceptron |
| 1969 | *Perceptrons*; the AI winter |
| 1986 | Backpropagation |
| 2012 | AlexNet wins ImageNet |
| 2013 | DeepMind learns Atari games |
| 2016 | AlphaGo beats Lee Sedol, 4–1 |
| 2017 | The transformer |
| 2022 | ChatGPT |

## The thread

Every one of these machines got good the same way: **a goal, a score, and a lot of tries.** Win at Pong. Win at Go. Guess the next word.

And Ada? She said a machine can only do what we tell it. She was half right. We still set the goal. But *how* it gets there, it works out more and more for itself. That's what makes it useful, and it's why you still check its work.
