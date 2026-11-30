import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "../api.js";
import SwipeCard from "./SwipeCard.jsx";
import MatchModal from "./MatchModal.jsx";
import Matches from "./Matches.jsx";

const icon = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export default function Discover() {
  const [view, setView] = useState("swipe");
  const [queue, setQueue] = useState(null);
  const [matches, setMatches] = useState([]);
  const [me, setMe] = useState(null);
  const [matchWith, setMatchWith] = useState(null);
  const [error, setError] = useState(false);
  const [toast, setToast] = useState("");
  const [verdict, setVerdict] = useState(null);
  const topRef = useRef(null);
  const verdictTimer = useRef(null);

  const load = useCallback(async () => {
    setError(false);
    try {
      const [feed, m, profile] = await Promise.all([
        api.feed(),
        api.matches(),
        api.me(),
      ]);
      setQueue(feed.profiles);
      setMatches(m.matches);
      setMe(profile);
    } catch {
      setError(true);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  const announce = (profile, kind) => {
    clearTimeout(verdictTimer.current);
    setVerdict({ kind, name: profile.name.split(" ")[0], key: profile._id });
    verdictTimer.current = setTimeout(() => setVerdict(null), 1500);
  };

  const swipe = async (profile, direction) => {
    setQueue((q) => q.filter((p) => p._id !== profile._id));
    navigator.vibrate?.(8);
    try {
      const res = await api.swipe(profile._id, direction);
      if (res.match) {
        setMatchWith(res.profile);
        api
          .matches()
          .then((m) => setMatches(m.matches))
          .catch(() => {});
      }
    } catch {
      setQueue((q) => [profile, ...q]);
      flash("Couldn't save that swipe. Try again.");
    }
  };

  const reset = async () => {
    try {
      await api.reset();
      await load();
    } catch {
      flash("Couldn't reset the demo data.");
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (view !== "swipe" || matchWith) return;
      if (e.key === "ArrowRight") topRef.current?.fly("like");
      if (e.key === "ArrowLeft") topRef.current?.fly("pass");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, matchWith]);

  const hasCards = queue && queue.length > 0;

  return (
    <section className="discover">
      <header className="head">
        <h1 className="logo" aria-label="Coy Discover">
          coy
          <i />
        </h1>
        <div className="fchips" role="tablist">
          <button
            role="tab"
            aria-selected={view === "swipe"}
            className={`fchip${view === "swipe" ? " on" : ""}`}
            onClick={() => setView("swipe")}
          >
            Swipe
          </button>
          <button
            role="tab"
            aria-selected={view === "matches"}
            className={`fchip${view === "matches" ? " on" : ""}`}
            onClick={() => setView("matches")}
          >
            Matches{matches.length > 0 && <b>{matches.length}</b>}
          </button>
        </div>
      </header>

      {view === "matches" ? (
        <Matches matches={matches} onStartSwiping={() => setView("swipe")} />
      ) : (
        <>
          <div className="stage">
            {error ? (
              <div className="state">
                <h2>Can't reach the server</h2>
                <p>Start the API and MongoDB, then try again.</p>
                <button className="btn primary" onClick={load}>
                  Try again
                </button>
              </div>
            ) : queue === null ? (
              <div
                className="spinner"
                role="status"
                aria-label="Loading profiles"
              />
            ) : !hasCards ? (
              <div className="state">
                <h2>You're all caught up</h2>
                <p>
                  There are no new profiles right now. Check back later, or look
                  at your matches.
                </p>
                <button
                  className="btn primary"
                  onClick={() => setView("matches")}
                >
                  See matches
                </button>
                <button className="btn ghost" onClick={reset}>
                  Reset demo data
                </button>
              </div>
            ) : (
              queue
                .slice(0, 2)
                .map((p, i) => (
                  <SwipeCard
                    key={p._id}
                    profile={p}
                    isTop={i === 0}
                    ref={i === 0 ? topRef : null}
                    onCommit={(dir) => announce(p, dir)}
                    onSwipe={(dir) => swipe(p, dir)}
                  />
                ))
            )}
            <div className="verdict-wrap" aria-live="polite">
              <AnimatePresence>
                {verdict && (
                  <motion.div
                    key={verdict.key}
                    className={`verdict ${verdict.kind}`}
                    initial={{ y: -14, opacity: 0, scale: 0.9 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  >
                    {verdict.kind === "like"
                      ? `♥ Liked ${verdict.name}`
                      : `✕ Passed on ${verdict.name}`}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          {hasCards && (
            <div className="actions">
              <button
                className="round pass"
                aria-label="Pass"
                onClick={() => topRef.current?.fly("pass")}
              >
                <svg viewBox="0 0 24 24" {...icon}>
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
              <button
                className="round like"
                aria-label="Like"
                onClick={() => topRef.current?.fly("like")}
              >
                <svg viewBox="0 0 24 24" {...icon} fill="currentColor">
                  <path d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 7.5 2.5c0 5.4-7.5 10-7.5 10z" />
                </svg>
              </button>
            </div>
          )}
        </>
      )}

      <AnimatePresence>
        {matchWith && (
          <MatchModal
            me={me}
            profile={matchWith}
            onClose={() => setMatchWith(null)}
            onViewMatches={() => {
              setMatchWith(null);
              setView("matches");
            }}
          />
        )}
      </AnimatePresence>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </section>
  );
}
