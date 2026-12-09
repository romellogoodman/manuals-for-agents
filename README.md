# Manuals for agents

Design systems written up from identity standards manuals, so a coding agent can design with them. This is the starter for Session 2 of Designing with Coding Agents. Tonight you pick one design system, make a poster for its event, and grow the poster into a wall of twelve things.

## Start here

1. Unzip this folder somewhere easy to find, and open it in your coding agent (Claude Code, Codex or Grok Build). Keep it outside your Session 1 folder: `AGENTS.md` files stack, so one in a folder above this would mix your own rules with the system's.
2. You need Node (the Session 1 homework). Ask your agent to run `npm install` in this folder and tell you if it worked. It ends with a line about "vulnerabilities". That is normal here and nothing to fix.
3. Open `canvas.html` in a browser by double-clicking it. It is empty for now. Every image your agent makes shows up there; reload the page after each one.

## What's here

- `systems/`: the three design systems you can pick from, each a set of rules written from a real identity manual, with an event and a list of twelve things the event needs:
  - **NASA Graphics Standards Manual, 1976**: the launch of an orbiter to Venus.
  - **National Park Service Unigrid, 1977**: an open day at a national seashore.
  - **New York City Transit Authority signs, 1970**: a new subway station opens.

  `systems/README.md` says more about each.
- `AGENTS.md`: what your agent reads first. It explains this folder to the agent. When you pick a system, its rules go into the Design section at the end of this file. It is a plain text file: open it in any text editor to read what your agent is following.
- `brief.md`: appears when you pick a system. The event, its words, and the twelve things.
- `layouts/`: one file per design. `data/`: the words that go into them. Your agent writes both. A layout opened on its own looks broken (curly brackets and the wrong font): the words only go in when your agent renders it. Look at the images in `out/` instead.
- `out/`: the images.
- `canvas.html`: the wall where you see everything you've made, side by side. Drag an image onto another to start a group, and click a group's name to change it.
- `render.mjs`, `wall.mjs`, `setup.mjs`: the small scripts your agent runs to make an image, to put several images in one picture, and to set up a system. You never need to open them.

## Good to know

- You pick one system and keep it all night.
- The logos are not here. Where a logo belongs you will see a box with a dashed outline and a label, or, in the two systems that never had a logo on their pieces (the Park Service and the subway signs), nothing at all. That is on purpose: the systems are for study, and the real marks belong to their owners.
- The only typeface is Inter. It stands in for each system's own typeface.
- Your agent cannot see your canvas, your browser or your screen. To show it something, take a screenshot, draw on it, and drop it into the chat.
- If an image looks broken (words off the edge, things on top of each other), say so. The script that makes the images cannot tell, so your agent has to look, and so do you.
- To take an image off the canvas, delete its file from `out/` (or ask your agent to).
