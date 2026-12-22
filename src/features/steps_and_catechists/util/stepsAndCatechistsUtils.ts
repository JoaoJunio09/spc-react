export const stepsPath = "/etapas-e-catequistas";

export function unitName(unit: string | null | undefined) {
  if (unit === "SAO_SEBASTIAO") return "Paróquia São Sebastião";
  if (unit === "DIVINO_ESPIRITO_SANTO") return "Comunidade Divino Espírito Santo";
  return "Não informada";
}
