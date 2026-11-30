import { motion } from "framer-motion";

const spring = (delay = 0) => ({
  type: "spring",
  stiffness: 220,
  damping: 18,
  delay,
});

export default function MatchModal({ me, profile, onClose, onViewMatches }) {
  return (
    <motion.div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label="It's a match"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.h2
        className="match-title"
        initial={{ scale: 0.5, opacity: 0, rotate: -6 }}
        animate={{ scale: 1, opacity: 1, rotate: -3 }}
        transition={spring(0.1)}
      >
        It's a match!
      </motion.h2>
      <p>You and {profile.name} liked each other.</p>
      <div className="duo">
        <motion.img
          src={me?.photo}
          alt="You"
          initial={{ x: -90, opacity: 0, rotate: -20 }}
          animate={{ x: 0, opacity: 1, rotate: -7 }}
          transition={spring(0.2)}
        />
        <motion.img
          src={profile.photo}
          alt={profile.name}
          initial={{ x: 90, opacity: 0, rotate: 20 }}
          animate={{ x: 0, opacity: 1, rotate: 7 }}
          transition={spring(0.2)}
        />
      </div>
      <div className="overlay-actions">
        <button className="btn light" onClick={onViewMatches}>
          See your matches
        </button>
        <button className="btn lilac" onClick={onClose}>
          Keep swiping
        </button>
      </div>
    </motion.div>
  );
}
