import Phaser from 'phaser';
import type { Player } from './Player';

type WardenState = 'idle' | 'approach' | 'windup' | 'attack' | 'special' | 'hurt' | 'dead';

export class FallenWarden extends Phaser.Physics.Arcade.Sprite {
  readonly maxHp = 480;
  hp = this.maxHp;
  private state: WardenState = 'idle';
  private elapsed = 0;
  private facing = -1;
  private lastAttackId = -1;
  private pattern = 0;
  private attackHit = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'warden-idle');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 0.9375).setScale(0.72).setDepth(4).setFlipX(true);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(104, 188);
    body.setOffset(76, 48);
    body.setCollideWorldBounds(true);
    this.play('warden-idle-loop');
  }

  get isDead(): boolean { return this.state === 'dead'; }

  updateAI(player: Player, delta: number): void {
    if (this.isDead) return;
    this.elapsed += delta;
    const distance = Math.abs(player.x - this.x);
    if (this.state === 'hurt') {
      this.setVelocityX(0);
      if (this.elapsed >= 280) this.enter('approach');
      return;
    }
    if (this.state === 'idle' || this.state === 'approach') {
      if (distance > 560) {
        this.enter('idle');
        return;
      }
      this.face(player);
      if (distance > 108) {
        this.enter('approach');
        this.setVelocityX((player.x < this.x ? -1 : 1) * 42);
      } else {
        this.setVelocityX(0);
        this.pattern += 1;
        this.enter(this.pattern % 3 === 0 ? 'special' : 'windup');
      }
      return;
    }
    if (this.state === 'windup' && this.elapsed >= 430) {
      this.enter('attack');
      return;
    }
    if (this.state === 'special' && this.elapsed >= 650) {
      this.enter('attack');
      return;
    }
    if (this.state === 'attack' && this.elapsed >= 760) {
      this.enter('approach');
    }
  }

  getAttackBox(): Phaser.Geom.Rectangle | null {
    if (this.state !== 'attack' || this.elapsed < 250 || this.elapsed > 540 || this.attackHit) return null;
    const range = 116;
    return new Phaser.Geom.Rectangle(
      this.facing > 0 ? this.x + 16 : this.x - range - 16,
      this.y - 116,
      range,
      100,
    );
  }

  markAttackHit(): void { this.attackHit = true; }

  receiveHit(attackId: number, damage: number, fromX: number): boolean {
    if (this.isDead || attackId === this.lastAttackId) return false;
    this.lastAttackId = attackId;
    this.hp = Math.max(0, this.hp - damage);
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(70, () => this.clearTint());
    if (this.hp <= 0) {
      this.enter('dead');
      this.setVelocity(0, 0);
      (this.body as Phaser.Physics.Arcade.Body).enable = false;
      this.scene.events.emit('boss-died', this);
    } else {
      this.setVelocity(fromX < this.x ? 35 : -35, -12);
      this.enter('hurt');
    }
    return true;
  }

  private face(player: Player): void {
    this.facing = player.x >= this.x ? 1 : -1;
    this.setFlipX(this.facing < 0);
  }

  private enter(next: WardenState): void {
    if (this.state === next && next !== 'hurt') return;
    this.state = next;
    this.elapsed = 0;
    if (next !== 'attack') this.attackHit = false;
    if (next === 'idle') {
      this.setVelocityX(0);
      this.play('warden-idle-loop', true);
    } else if (next === 'approach') {
      this.play('warden-move-loop', true);
    } else if (next === 'windup') {
      this.setVelocityX(0);
      this.play('warden-attack-01');
    } else if (next === 'special') {
      this.setVelocityX(0);
      this.play('warden-special');
    } else if (next === 'attack') {
      this.setVelocityX(0);
      this.play(this.pattern % 3 === 0 ? 'warden-attack-02' : 'warden-attack-01');
    } else if (next === 'hurt') {
      this.setVelocityX(0);
      this.play('warden-damage');
    } else if (next === 'dead') {
      this.setVelocity(0, 0);
      this.play('warden-death');
    }
  }
}
