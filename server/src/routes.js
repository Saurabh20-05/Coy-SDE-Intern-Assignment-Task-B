import { Router } from "express";
import mongoose from "mongoose";
import { User, Swipe, Match, getMe, pairKey } from "./models.js";

const router = Router();
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

const PUBLIC = "name age photo bio location course interests";

const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

router.get(
  "/me",
  wrap(async (req, res) => {
    const me = await getMe();
    res.json({ _id: me._id, name: me.name, photo: me.photo });
  }),
);

router.get(
  "/feed",
  wrap(async (req, res) => {
    const me = await getMe();
    const swiped = await Swipe.find({ from: me._id }).distinct("to");
    const profiles = await User.find({
      isMe: { $ne: true },
      _id: { $nin: swiped },
    })
      .select(PUBLIC)
      .lean();
    res.json({ profiles: shuffle(profiles) });
  }),
);

router.post(
  "/swipe",
  wrap(async (req, res) => {
    const { profileId, direction } = req.body ?? {};
    if (!["like", "pass"].includes(direction)) {
      return res
        .status(400)
        .json({ error: 'direction must be "like" or "pass"' });
    }
    if (!mongoose.isValidObjectId(profileId)) {
      return res.status(400).json({ error: "profileId is invalid" });
    }

    const me = await getMe();
    if (String(profileId) === String(me._id)) {
      return res.status(400).json({ error: "You cannot swipe on yourself" });
    }
    const target = await User.findById(profileId).select(PUBLIC).lean();
    if (!target) return res.status(404).json({ error: "Profile not found" });

    const key = pairKey(me._id, target._id);
    const { upsertedCount } = await Swipe.updateOne(
      { from: me._id, to: target._id },
      { $setOnInsert: { direction } },
      { upsert: true },
    ).catch((e) =>
      e.code === 11000 ? { upsertedCount: 0 } : Promise.reject(e),
    );

    if (!upsertedCount) {
      const matched = !!(await Match.exists({ key }));
      return res.json({
        recorded: false,
        match: matched,
        profile: matched ? target : undefined,
      });
    }

    let matched = false;
    if (
      direction === "like" &&
      (await Swipe.exists({ from: target._id, to: me._id, direction: "like" }))
    ) {
      await Match.updateOne(
        { key },
        { $setOnInsert: { key, users: [me._id, target._id] } },
        { upsert: true },
      );
      matched = true;
    }

    res.status(201).json({
      recorded: true,
      match: matched,
      profile: matched ? target : undefined,
    });
  }),
);

router.get(
  "/matches",
  wrap(async (req, res) => {
    const me = await getMe();
    const matches = await Match.find({ users: me._id })
      .sort({ createdAt: -1 })
      .lean();
    const otherIds = matches.map((m) => m.users.find((u) => !u.equals(me._id)));
    const profiles = await User.find({ _id: { $in: otherIds } })
      .select(PUBLIC)
      .lean();
    const byId = new Map(profiles.map((p) => [String(p._id), p]));
    res.json({
      matches: matches.map((m, i) => ({
        id: m._id,
        matchedAt: m.createdAt,
        profile: byId.get(String(otherIds[i])),
      })),
    });
  }),
);

router.post(
  "/reset",
  wrap(async (req, res) => {
    if (process.env.NODE_ENV === "production")
      return res.status(404).json({ error: "Not found" });
    const me = await getMe();
    await Promise.all([
      Swipe.deleteMany({ from: me._id }),
      Match.deleteMany({ users: me._id }),
    ]);
    res.json({ ok: true });
  }),
);

export default router;
