import { forwardRef, useImperativeHandle, useRef } from "react";
import {
  motion,
  animate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

const THRESHOLD = 110;
const clamp01 = (n) => Math.min(1, Math.max(0, n));

const SwipeCard = forwardRef(function SwipeCard(
  { profile, isTop, onCommit, onSwipe },
  ref,
) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-250, 250], [-12, 12]);

  const verdict = useMotionValue(0);

  const likeTarget = useTransform([x, verdict], ([xv, v]) =>
    v === 1 ? 1 : clamp01((xv - 30) / 100),
  );
  const passTarget = useTransform([x, verdict], ([xv, v]) =>
    v === -1 ? 1 : clamp01((-xv - 30) / 100),
  );
  const likeAmt = useSpring(likeTarget, { stiffness: 700, damping: 40 });
  const passAmt = useSpring(passTarget, { stiffness: 700, damping: 40 });
  const likeScale = useTransform(likeAmt, [0, 1], [0.7, 1.08]);
  const passScale = useTransform(passAmt, [0, 1], [0.7, 1.08]);
  const likeWash = useTransform(likeAmt, [0, 1], [0, 0.5]);
  const passWash = useTransform(passAmt, [0, 1], [0, 0.5]);

  const flying = useRef(false);
  const cardEl = useRef(null);

  const fly = async (direction, velocity = 0) => {
    if (flying.current) return;
    flying.current = true;
    const sign = direction === "like" ? 1 : -1;
    verdict.set(sign);
    onCommit?.(direction);

    const el = cardEl.current;
    const gone = el ? el.offsetWidth + el.offsetHeight * 0.25 + 60 : 600;
    await new Promise((resolve) => {
      const controls = animate(x, sign * (gone + 160), {
        type: "spring",
        stiffness: 110,
        damping: 20,
        velocity: sign * Math.max(Math.abs(velocity), 500),
        onUpdate: (v) => {
          if (Math.abs(v) > gone) {
            controls.stop();
            resolve();
          }
        },
      });
    });
    onSwipe(direction);
  };
  useImperativeHandle(ref, () => ({ fly: (direction) => fly(direction) }));

  const onDragEnd = (_, { offset, velocity }) => {
    const power = offset.x + velocity.x * 0.2;
    if (power > THRESHOLD) fly("like", velocity.x);
    else if (power < -THRESHOLD) fly("pass", velocity.x);
    else animate(x, 0, { type: "spring", stiffness: 420, damping: 32 });
  };

  return (
    <motion.article
      ref={cardEl}
      className="card"
      style={{ x, rotate, zIndex: isTop ? 2 : 1, touchAction: "pan-y" }}
      drag={isTop ? "x" : false}
      dragMomentum={false}
      onDragEnd={onDragEnd}
      initial={false}
      animate={{ scale: isTop ? 1 : 0.95, y: isTop ? 0 : 12 }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      aria-hidden={!isTop}
    >
      <div className="art">
        <img
          className="photo"
          src={profile.photo}
          alt={`${profile.name}, ${profile.age}`}
          draggable={false}
          onError={(e) => {
            e.currentTarget.style.visibility = "hidden";
          }}
        />
        <motion.div className="wash like" style={{ opacity: likeWash }} />
        <motion.div className="wash pass" style={{ opacity: passWash }} />
        <motion.span
          className="stamp like"
          style={{ opacity: likeAmt, scale: likeScale, rotate: -9 }}
        >
          like
        </motion.span>
        <motion.span
          className="stamp pass"
          style={{ opacity: passAmt, scale: passScale, rotate: 9 }}
        >
          nope
        </motion.span>
      </div>
      <div className="meta">
        <h2>
          {profile.name} <span>{profile.age}</span>
        </h2>
        <p className="where">{profile.location}</p>
        {profile.course && <p className="course">{profile.course}</p>}
        <p className="bio">{profile.bio}</p>
        <ul className="tags">
          {profile.interests.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </div>
    </motion.article>
  );
});

export default SwipeCard;
