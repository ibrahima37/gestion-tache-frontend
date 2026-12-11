import { SafeUrl } from "@angular/platform-browser";
import { StatutRapport } from "../enums/statut-rapport.enum";
import { TacheDto } from "./tache.dto";

export interface RapportDto{
    id: string;
    titre: string;
    contenu: string;
    auteurId: string;
    nomFichier: string;
    chemeinFichier: string;
    dateRapport: Date;
    statutRapport: StatutRapport;
    tache: TacheDto;
}

export interface RapportRequestDto {
  titre: string;
  contenu: string;
  tacheId: string;
  signature?: string; 
  nomSignataire?: string;
}

export interface RapportStatutDto {
  statut: StatutRapport.VALIDE | StatutRapport.A_CORRIGER;
  retourAdmin?: string;
}

export interface RapportResponseDto {
  id: string;
  titre: string;
  contenu: string;
  auteurId: string;
  auteurNom?: string;
  auteurPrenom?: string;
  nomFichier?: string;
  cheminFichier?: string;
  dateRapport: string;
  dateValidation?: string;
  retourAdmin?: string;
  statut: StatutRapport;
  tacheId: string;
  tacheTitre?: string;

  signature: string | null;
  nomSignataire: string | null;
  dateSignature: string | null;

  signatureSafe?: SafeUrl | null;
}