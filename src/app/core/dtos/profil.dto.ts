import { DroitDto } from "./droit.dto";

export interface ProfilDto{
    id: string;
    nomProfil: string;
    description?: string;
    droits: DroitDto[];
    utilisateursCount?: number;
}

export interface CreerProfilDto{
    nomProfil: string;
    description: string;
}