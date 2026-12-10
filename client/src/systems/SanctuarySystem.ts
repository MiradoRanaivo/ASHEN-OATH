import Phaser from 'phaser';
import { DEPTH } from '../config/GameConfig';
import { CHECKPOINTS, DEFAULT_CHECKPOINT, type Checkpoint } from '../data/Checkpoints';
import { getCurrentSave, getSaveMode, persistSave, type GameSave } from '../services/saveService';
import { Player } from '../entities/Player';
import { Hud } from '../ui/Hud';

const INTERACTION_DISTANCE = 48;

export class SanctuarySystem {
  private readonly scene: Phaser.Scene;
  private readonly player: Player;
  private readonly hud: Hud;
  private readonly onRest: (checkpoint: Checkpoint) => void;
  private readonly interactKey: Phaser.Input.Keyboard.Key;
  private readonly altInteractKey: Phaser.Input.Keyboard.Key;
  private readonly activeIds: Set<string>;
  private readonly shrineGlows = new Map<string, Phaser.GameObjects.Arc>();
  private nearbyCheckpoint: Checkpoint | undefined;
  private busy = false;
  private statusMessage = '';
  private statusUntil = 0;

  constructor(
    scene: Phaser.Scene,
    player: Player,
    hud: Hud,
    onRest: (checkpoint: Checkpoint) => void,
  ) {
    this.scene = scene;
    this.player = player;
    this.hud = hud;
    this.onRest = onRest;
    const keyboard = scene.input.keyboard!;
    this.interactKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.altInteractKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);

    const save = getCurrentSave();
    const activeCheckpointId = this.findCheckpoint(save.checkpointId).id;
    this.activeIds = new Set(save.activatedCheckpointIds);
    this.activeIds.add(activeCheckpointId);
    this.createShrines();
  }

  static startingCheckpoint(): Checkpoint {
    const save = getCurrentSave();
    return CHECKPOINTS.find(({ id }) => id === save.checkpointId) ?? DEFAULT_CHECKPOINT;
  }

  update(): void {
    if (this.player.isDead) {
      this.hud.setCheckpointStatus('');
      return;
    }

    this.nearbyCheckpoint = CHECKPOINTS.find(
      (checkpoint) => Math.abs(this.player.x - checkpoint.x) <= INTERACTION_DISTANCE,
    );
    const defaultStatus = this.nearbyCheckpoint
      ? `${this.nearbyCheckpoint.name} — E/F : se reposer`
      : `Sauvegarde ${getSaveMode() === 'server' ? 'Docker' : 'locale'}`;
    const status = this.busy
      ? 'Sauvegarde en cours…'
      : this.scene.time.now < this.statusUntil
        ? this.statusMessage
        : defaultStatus;
    this.hud.setCheckpointStatus(status);

    const pressed = Phaser.Input.Keyboard.JustDown(this.interactKey)
      || Phaser.Input.Keyboard.JustDown(this.altInteractKey);
    if (pressed && this.nearbyCheckpoint && !this.busy) {
      void this.activate(this.nearbyCheckpoint);
    }
  }

  private async activate(checkpoint: Checkpoint): Promise<void> {
    this.busy = true;
    this.statusMessage = 'Sauvegarde en cours…';
    this.statusUntil = Number.POSITIVE_INFINITY;
    this.activeIds.add(checkpoint.id);
    this.shrineGlows.get(checkpoint.id)?.setFillStyle(0xd8a568, 0.3);
    this.onRest(checkpoint);

    const save: GameSave = {
      version: 1,
      checkpointId: checkpoint.id,
      activatedCheckpointIds: [...this.activeIds],
    };
    try {
      const mode = await persistSave(save);
      this.statusMessage = mode === 'server'
        ? `${checkpoint.name} — sauvegardé`
        : `${checkpoint.name} — sauvegarde locale`;
      this.statusUntil = this.scene.time.now + 3000;
    } catch (error) {
      console.error('Impossible de conserver la progression du sanctuaire.', error);
      this.statusMessage = 'Erreur : sauvegarde impossible';
      this.statusUntil = this.scene.time.now + 5000;
    } finally {
      this.busy = false;
    }
  }

  private createShrines(): void {
    for (const checkpoint of CHECKPOINTS) {
      const shrine = this.scene.add.container(checkpoint.x, checkpoint.y);
      const glow = this.scene.add.circle(0, -13, 17, 0xb87a58, 0.18);
      const flame = this.scene.add.triangle(0, -13, 0, -18, -5, 0, 5, 0, 0xe9bd75, 0.95);
      const base = this.scene.add.rectangle(0, -2, 22, 5, 0x59434a, 1);
      const rune = this.scene.add.rectangle(0, -6, 12, 2, 0xd8c8ad, 0.9);
      shrine.add([glow, flame, base, rune]);
      shrine.setDepth(DEPTH.platform + 1);
      this.shrineGlows.set(checkpoint.id, glow);
      if (this.activeIds.has(checkpoint.id)) {
        glow.setFillStyle(0xd8a568, 0.3);
      }
      this.scene.tweens.add({
        targets: flame,
        y: -16,
        alpha: 0.65,
        duration: 700,
        yoyo: true,
        repeat: -1,
      });
      this.scene.add.text(checkpoint.x, checkpoint.y - 34, checkpoint.name, {
        fontFamily: 'Georgia, serif',
        fontSize: '6px',
        color: '#d8c8ad',
        stroke: '#100f14',
        strokeThickness: 2,
      }).setOrigin(0.5, 1).setDepth(DEPTH.platform + 1);
    }
  }

  private findCheckpoint(id: string): Checkpoint {
    return CHECKPOINTS.find((checkpoint) => checkpoint.id === id) ?? DEFAULT_CHECKPOINT;
  }
}
