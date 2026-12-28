import {
  SLOTS,
  jerseyInk,
  jerseyNumbers,
  shortName,
  teamColors,
} from "@/lib/teams";

type BoardPlayer = { id: number; name: string };

type Props = {
  teamCode: string;
  players: BoardPlayer[];
  compact?: boolean;
};

/**
 * Half-court lineup board: five players placed by position, each drawn as a
 * jersey in the team colors with a number and a name plate.
 */
export default function CourtBoard({ teamCode, players, compact = false }: Props) {
  const five = players.slice(0, 5);
  const { primary, secondary } = teamColors(teamCode);
  const ink = jerseyInk(primary);
  const numbers = jerseyNumbers(five.map((p) => p.id));

  return (
    <div className={`court-board${compact ? " is-compact" : ""}`}>
      <svg
        viewBox="0 0 640 600"
        role="img"
        aria-label={`Lineup board for ${teamCode}: ${five.map((p) => p.name).join(", ")}`}
      >
        <defs>
          <linearGradient id="cb-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#17202a" />
            <stop offset="55%" stopColor="#101720" />
            <stop offset="100%" stopColor="#0a0f15" />
          </linearGradient>
          <radialGradient id="cb-glow" cx="50%" cy="8%" r="70%">
            <stop offset="0%" stopColor="rgba(255,122,61,0.20)" />
            <stop offset="60%" stopColor="rgba(255,122,61,0.03)" />
            <stop offset="100%" stopColor="rgba(255,122,61,0)" />
          </radialGradient>
          <clipPath id="cb-clip">
            <rect x="0" y="0" width="640" height="600" rx="22" />
          </clipPath>
        </defs>

        <g clipPath="url(#cb-clip)">
          <rect x="0" y="0" width="640" height="600" fill="url(#cb-floor)" />
          <rect x="0" y="0" width="640" height="600" fill="url(#cb-glow)" />

          {/* Court lines */}
          <g fill="none" stroke="rgba(255,255,255,0.20)" strokeWidth="2.5" strokeLinecap="round">
            <path d="M60 12 L60 140 A272 272 0 0 0 580 140 L580 12" />
            <line x1="0" y1="12" x2="640" y2="12" />
            <line x1="0" y1="600" x2="640" y2="600" />
            <circle cx="320" cy="600" r="74" />
            <rect x="258" y="12" width="124" height="230" fill="rgba(255,122,61,0.08)" stroke="rgba(255,255,255,0.26)" />
            <circle cx="320" cy="242" r="60" fill="rgba(255,122,61,0.05)" stroke="rgba(255,255,255,0.26)" />
            <path d="M274 60 A46 46 0 0 0 366 60" stroke="rgba(255,255,255,0.28)" />
          </g>

          {/* Hoop and backboard */}
          <line x1="278" y1="44" x2="362" y2="44" stroke="#e9eef3" strokeWidth="5" strokeLinecap="round" />
          <line x1="320" y1="44" x2="320" y2="60" stroke="#8fa0b3" strokeWidth="3" />
          <circle cx="320" cy="66" r="11" fill="none" stroke="#ff7a3d" strokeWidth="4" />
          <circle cx="320" cy="66" r="3" fill="#ff7a3d" />

          {/* Players */}
          {five.map((p, i) => {
            const slot = SLOTS[i];
            const num = numbers[i];
            return (
              <g key={p.id} transform={`translate(${slot.x} ${slot.y})`}>
                {/* Position chip */}
                <g transform="translate(0 -78)">
                  <rect x="-21" y="-11" width="42" height="22" rx="11" fill="#0b1016" stroke="rgba(255,255,255,0.22)" />
                  <text
                    x="0"
                    y="4.5"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="800"
                    letterSpacing="0.06em"
                    fill="#c9d4df"
                  >
                    {slot.pos}
                  </text>
                </g>

                {/* Floor shadow */}
                <ellipse cx="0" cy="56" rx="46" ry="10" fill="rgba(0,0,0,0.45)" />

                {/* Jersey */}
                <g transform="scale(0.9)">
                  <path
                    d="M-30-52 L-14-52 Q0-40 14-52 L30-52 L58-34 L42-4 L29-13 L29 52 L-29 52 L-29-13 L-42-4 L-58-34 Z"
                    fill={primary}
                    stroke={secondary}
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M-14-52 Q0-38 14-52"
                    fill="none"
                    stroke={secondary}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <text
                    x="0"
                    y="22"
                    textAnchor="middle"
                    fontSize="40"
                    fontWeight="900"
                    fill={ink}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {num}
                  </text>
                </g>

                {/* Name plate */}
                <g transform="translate(0 84)">
                  <rect
                    x={-Math.min(78, shortName(p.name, 13).length * 4.6 + 16)}
                    y="-13"
                    width={Math.min(156, shortName(p.name, 13).length * 9.2 + 32)}
                    height="26"
                    rx="13"
                    fill="rgba(8,11,16,0.82)"
                    stroke="rgba(255,255,255,0.16)"
                  />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="700"
                    letterSpacing="0.03em"
                    fill="#eef3f8"
                  >
                    {shortName(p.name, 13)}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
