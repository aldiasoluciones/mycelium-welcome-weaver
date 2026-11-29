export const PRIMARY_NAVIGATION = [
  { to: "/asistente", label: "Myko", sections: ["/perfil", "/ruta", "/simulador"] },
  { to: "/pulsos", label: "El Radar", sections: [] },
  { to: "/vault", label: "El Vault", sections: ["/bitacora", "/diario"] },
] as const;

export type PrimaryDestination = (typeof PRIMARY_NAVIGATION)[number]["to"];