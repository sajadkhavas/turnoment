import { useId } from "react";
import type { ReactNode } from "react";

import {
  Swords,
  Trophy,
  Crown,
  Gamepad2,
  ShieldCheck,
  UsersRound,
} from "lucide-react";

import "./elite-arena-r103.css";

type Kind =
  | "rivalry"
  | "squad"
  | "directory"
  | "tournaments"
  | "matches"
  | "my-tournaments";

const design = {
  rivalry: {
    title: "RIVALRY / HEAD TO HEAD",
    colors: ["#ffe4ba", "#f59e42", "#783023"],
    icon: Swords,
  },
  squad: {
    title: "SQUAD COMMAND",
    colors: ["#d9fbff", "#38bdf8", "#184c73"],
    icon: Crown,
  },
  directory: {
    title: "ESPORTS / TEAM DIRECTORY",
    colors: ["#f1e0ff", "#b58af6", "#482370"],
    icon: UsersRound,
  },
  tournaments: {
    title: "TOURNOMATCH / CHAMPIONSHIP",
    colors: ["#fff1c2", "#dbad50", "#71461b"],
    icon: Trophy,
  },
  matches: {
    title: "PLAYER / MATCH CENTER",
    colors: ["#d5faff", "#37c3ca", "#175368"],
    icon: Gamepad2,
  },
  "my-tournaments": {
    title: "COMPETITIVE / JOURNEY",
    colors: ["#f1e5ff", "#a78bfa", "#43216e"],
    icon: ShieldCheck,
  },
};

const fa = (value: number) =>
  value.toLocaleString("fa-IR");

export function ArenaCrest({
  kind,
  compact = false,
}: {
  kind: Kind;
  compact?: boolean;
}) {
  const uid = useId();
  const metal = `${uid}-metal`;
  const light = `${uid}-light`;

  const [a, b, c] = design[kind].colors;
  const Icon = design[kind].icon;

  return (
    <span
      className={`tm103-crest ${compact ? "tm103-crest-compact" : ""}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 220 230">
        <defs>
          <linearGradient id={metal} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop stopColor={c}/>
            <stop offset=".18" stopColor={a}/>
            <stop offset=".35" stopColor={b}/>
            <stop offset=".55" stopColor={c}/>
            <stop offset=".76" stopColor={a}/>
            <stop offset="1" stopColor={b}/>
          </linearGradient>

          <radialGradient id={light}>
            <stop stopColor={b} stopOpacity=".4"/>
            <stop offset="1" stopColor={b} stopOpacity="0"/>
          </radialGradient>
        </defs>

        <circle cx="110" cy="115" r="108"
          fill={`url(#${light})`}/>

        <circle cx="110" cy="115" r="97"
          fill="none" stroke={b}
          strokeOpacity=".22" strokeDasharray="2 7"/>

        <path
          d="M66 74L4 25L16 89L56 130L27 108L39 167L110 218L181 167L193 108L164 130L204 89L216 25L154 74Z"
          fill={`url(#${metal})`} stroke={c} strokeWidth="2"/>

        <path
          d="M110 20L178 60L171 150L110 207L49 150L42 60Z"
          fill={`url(#${metal})`} stroke={a} strokeWidth="2"/>

        <path
          d="M110 35L164 67L158 142L110 188L62 142L56 67Z"
          fill="#151120" stroke={c} strokeWidth="3"/>

        <path
          d="M110 44L154 72L149 136L110 175L71 136L66 72Z"
          fill={c} fillOpacity=".45" stroke={b}/>

        <path
          d="M72 48L61 8L91 25L110 2L129 25L159 8L148 48L110 63Z"
          fill={`url(#${metal})`} stroke={a}/>

        <path
          d="M110 199L125 214L110 229L95 214Z"
          fill={`url(#${metal})`} stroke={a}/>

        <path
          d="M20 21L24 8L28 21L24 34ZM190 167L194 154L198 167L194 180Z"
          fill={a}/>
      </svg>

      <span className="tm103-symbol" style={{ color: a }}>
        <Icon/>
      </span>
    </span>
  );
}

export function ArenaHero({
  kind,
  children,
}: {
  kind: Kind;
  children: ReactNode;
}) {
  return (
    <div
      data-tm103-arena={kind}
      className={`tm103-hero tm103-${kind}`}
      dir="rtl"
    >
      <div className="tm103-hero-copy">
        <p dir="ltr" className="tm103-kicker">
          {design[kind].title}
        </p>

        {children}
      </div>

      <ArenaCrest kind={kind}/>
    </div>
  );
}

export function ArenaScore({
  player,
  opponent,
  playerScore,
  opponentScore,
  outcome,
}: {
  player: string;
  opponent: string;
  playerScore: number | null;
  opponentScore: number | null;
  outcome?: string;
}) {
  const valid =
    outcome !== "void" &&
    playerScore !== null &&
    opponentScore !== null;

  return (
    <div
      data-tm103-score="true"
      className="tm103-scoreboard"
      dir="rtl"
    >
      <div className="tm103-score-side">
        <ArenaCrest kind="matches" compact/>
        <span className="tm103-player-name">{player}</span>
        <strong className="tm103-player-score">
          {valid ? fa(playerScore!) : "—"}
        </strong>
      </div>

      <div className="tm103-versus">
        <Swords/>
        <b>VS</b>
      </div>

      <div className="tm103-score-side">
        <ArenaCrest kind="rivalry" compact/>
        <span className="tm103-player-name">{opponent}</span>
        <strong className="tm103-player-score">
          {valid ? fa(opponentScore!) : "—"}
        </strong>
      </div>
    </div>
  );
}

export function ArenaHeadToHead({
  wins,
  losses,
  draws,
}: {
  wins: number;
  losses: number;
  draws: number;
}) {
  const total = wins + losses + draws;

  return (
    <div data-tm103-h2h="true" className="tm103-h2h" dir="rtl">
      <div className="tm103-h2h-labels">
        <span style={{color:"#34d399"}}>
          {fa(wins)} برد شما
        </span>
        <span>{fa(draws)} مساوی</span>
        <span style={{color:"#fb7185"}}>
          {fa(losses)} برد رقیب
        </span>
      </div>

      <div className="tm103-h2h-bar">
        {[
          [wins, "#34d399"],
          [draws, "#64748b"],
          [losses, "#fb7185"],
        ].map(([value,color], i) => (
          <span key={i} style={{
            background: String(color),
            width: `${total ? Number(value) / total * 100 : 0}%`,
          }}/>
        ))}
      </div>
    </div>
  );
}

export function ArenaCapacity({
  registered,
  limit,
}: {
  registered: number;
  limit: number;
}) {
  const percent = limit > 0
    ? Math.max(0, Math.min(100, registered / limit * 100))
    : 0;

  return (
    <div data-tm103-capacity="true" className="tm103-capacity">
      <div className="tm103-capacity-track"
        role="progressbar"
        aria-label="ظرفیت تکمیل‌شده مسابقه"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
      >
        <span style={{ width: `${percent}%` }}/>
      </div>

      <div className="tm103-capacity-labels">
        <span>{fa(Math.max(0, limit - registered))} جای خالی</span>
        <span>{fa(Math.round(percent))}٪ ظرفیت</span>
      </div>
    </div>
  );
}

export function ArenaPlacement({
  placement,
  wins,
  played,
}: {
  placement: number | null;
  wins: number;
  played: number;
}) {
  const medal = placement === 1
    ? "#eac46d"
    : placement === 2
      ? "#cbd5e1"
      : placement === 3
        ? "#cd966b"
        : "#a78bfa";

  return (
    <div data-tm103-placement="true" className="tm103-placement">
      <span style={{ color: medal }}>
        {placement !== null && placement >= 1 && placement <= 3
          ? <Trophy/>
          : <ShieldCheck/>}
      </span>

      <div>
        <p className="tm103-record-label">کارنامه رسمی</p>
        <b>
          {placement === null
            ? "رتبه اعلام نشده"
            : `رتبه ${fa(placement)}`}
        </b>
        <p className="tm103-record-label">
          {fa(wins)} برد از {fa(played)} مسابقه
        </p>
      </div>
    </div>
  );
}
