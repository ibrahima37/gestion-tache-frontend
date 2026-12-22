export interface AuditLog {
  id: number;
  personneId: string;
  email: string;
  nomComplet: string;
  action: string;
  details: string;
  ipAdresse: string;
  userAgent: string;
  heureConnexion: string | null;
  heureDeconnexion: string | null;
  dureeMinutes: number | null;
  dateAction: string;
}