/// Facts about the club that more than one page prints. Change them here.

/// The invite to the club's Discord server.
export const DISCORD_INVITE_URL = "https://discord.gg/pvz3PW69yw";

/// When and where the club meets, as a standing rule. Pages print the rule
/// and never work out a next date from it: a meeting can move, and a date the
/// site made up would send someone to an empty room.
export const MEETING_SCHEDULE = {
  when: "Second Thursday of every month at 6:30\u00a0PM",
  where: "On the mezzanine in the Commons in Abingdon, VA, above Tin Roof Kitchen",
} as const;
