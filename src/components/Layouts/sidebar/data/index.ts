import * as Icons from "../icons";

export const NAV_DATA = [
  {
    label: "MAIN MENU",
    items: [
      {
        title: "Environments",
        url: "/environments",
        icon: Icons.EnvIcon,
        items: [],
      },
      {
        title: "Settings",
        icon: Icons.Alphabet,
        url: "/settings",
        items: [],
      },
      {
        title: "Action Log",
        url: "/logs",
        icon: Icons.Calendar,
        items: [],
      },
      {
        title: "Profile",
        url: "/profile",
        icon: Icons.User,
        items: [],
      }
    ],
  },
];
