import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { TacheService } from '../../services/tache.service';
import { CommonModule } from '@angular/common';
import { Statut } from '../../core/enums/statut.enum';

Chart.register(...registerables);

interface StatutConfig {
  statut: Statut;
  label: string;
  color: string;
  bg: string;
  icon: string;
}

@Component({
  selector: 'app-statistique',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './statistique.component.html',
  styleUrls: ['./statistique.component.scss']
})
export class StatistiqueComponent implements OnInit, AfterViewInit, OnDestroy{

  @ViewChild('pieCanvas') pieCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('barCanvas') barCanvas!: ElementRef<HTMLCanvasElement>;

  private pieChart?: Chart;
  private barChart?: Chart;

  Statut = Statut;

  stats: Record<Statut, number> = {
    [Statut.EN_ATTENTE]: 0,
    [Statut.EN_COURS]: 0,
    [Statut.EN_REVISION]: 0,
    [Statut.TERMINEE]: 0,
    [Statut.REJETEE]: 0
  };

  statutsConfig: StatutConfig[] = [
    { statut: Statut.EN_ATTENTE, label: 'En attente', color: '#06b6d4', bg: 'rgba(6,182,212,0.8)', icon: 'bi-clock' },
    { statut: Statut.EN_COURS, label: 'En cours', color: '#a855f7', bg: 'rgba(168,85,247,0.8)', icon: 'bi-hourglass-split' },
    { statut: Statut.EN_REVISION, label: 'En révision', color: '#ec4899', bg: 'rgba(236,72,153,0.8)', icon: 'bi-eye' },
    { statut: Statut.TERMINEE, label: 'Terminée', color: '#22c55e', bg: 'rgba(34,197,94,0.8)', icon: 'bi-check-circle' },
    { statut: Statut.REJETEE, label: 'Rejetée', color: '#ef4444', bg: 'rgba(239,68,68,0.8)', icon: 'bi-x-circle' },
  ];

  total = 0;

  constructor(private tacheService: TacheService) {}

  ngOnInit(): void {
    this.loadStats();
  }

  ngAfterViewInit() {
    // Les graphiques se créent après le chargement des données
  }

  ngOnDestroy() {
    this.pieChart?.destroy();
    this.barChart?.destroy();
  }

  loadStats() {
    this.tacheService.listerTaches().subscribe({
      next: (taches: any[]) => {
        this.calculerStats(taches);
        this.creerGraphiques();
      },
      error: () => {
        const tachesTest = [
          { statut: Statut.EN_ATTENTE }, { statut: Statut.EN_ATTENTE },
          { statut: Statut.EN_COURS }, { statut: Statut.EN_COURS }, { statut: Statut.EN_COURS },
          { statut: Statut.EN_REVISION },
          { statut: Statut.TERMINEE }, { statut: Statut.TERMINEE }, { statut: Statut.TERMINEE }, { statut: Statut.TERMINEE },
          { statut: Statut.REJETEE }
        ];
        this.calculerStats(tachesTest);
        this.creerGraphiques();
      }
    });
  }

  calculerStats(taches: any[]) {
    // Reset
    this.stats = {
      [Statut.EN_ATTENTE]: 0,
      [Statut.EN_COURS]: 0,
      [Statut.EN_REVISION]: 0,
      [Statut.TERMINEE]: 0,
      [Statut.REJETEE]: 0
    };

    taches.forEach(t => {
      const raw = (t.statut || t.status || '').toString().toUpperCase().replace(/[\s-]/g, '_') as Statut;
      if (Object.values(Statut).includes(raw)) {
        this.stats[raw]++;
      }
    });

    this.total = taches.length;
  }

  creerGraphiques() {
    if (!this.pieCanvas || !this.barCanvas) {
      setTimeout(() => this.creerGraphiques(), 100);
      return;
    }
    const labels = ['EN ATTENTE', 'EN COURS', 'EN REVISION', 'TERMINEE', 'REJETEE'];
    const data = this.statutsConfig.map(c => this.stats[c.statut]);

    const colors = ['#06b6d4', '#a855f7', '#ec4899', '#22c55e', '#ef4444'];
    const colorsBg = ['rgba(6,182,212,0.8)', 'rgba(168,85,247,0.8)', 'rgba(236,72,153,0.8)', 'rgba(34,197,94,0.8)', 'rgba(239,68,68,0.8)'];

    // --- 1. DIAGRAMME CIRCULAIRE ---
    this.pieChart?.destroy();
    this.pieChart = new Chart(this.pieCanvas.nativeElement, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: colorsBg,
          borderColor: '#020617',
          borderWidth: 3,
          hoverOffset: 15
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: '#fff', padding: 15, font: { size: 13 } } },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const val = ctx.raw as number;
                const pct = this.total ? ((val / this.total) * 100).toFixed(1) : 0;
                return ` ${ctx.label}: ${val} (${pct}%)`;
              }
            }
          }
        },
        cutout: '65%'
      }
    });

    // --- 2. HISTOGRAMME ---
    this.barChart?.destroy();
    this.barChart = new Chart(this.barCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Nombre de tâches',
          data: data,
          backgroundColor: colorsBg,
          borderColor: colors,
          borderWidth: 1,
          borderRadius: 10,
          barThickness: 45
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => ` ${ctx.raw} tâches` } }
        },
        scales: {
          x: { ticks: { color: '#fff' }, grid: { color: 'rgba(255,255,255,0.1)' } },
          y: { beginAtZero: true, ticks: { color: '#fff', stepSize: 1 }, grid: { color: 'rgba(255,255,255,0.1)' } }
        }
      }
    });
  }

  getPourcentage(val: number): string {
    return this.total ? ((val / this.total) * 100).toFixed(0) : '0';
  }
}