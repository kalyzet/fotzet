"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchClub, type Club } from "@/lib/clubs";
import { fetchFormation, updateFormation, DEFAULT_FORMATION_TEMPLATES, type FormationPosition } from "@/lib/formations";
import { getClubPlayers } from "@/lib/api/players";
import type { Player } from "@/lib/types/player";
import { FootballPitch } from "@/components/formations/football-pitch";
import { SquadListPanel } from "@/components/formations/squad-list-panel";
import { useT } from "@/lib/i18n/language-context";
import { toast } from "sonner";

export function EditFormationContent({ id, formationId }: { id: string; formationId: string }) {
  const router = useRouter();
  const t = useT();

  const [club, setClub] = useState<Club | null>(null);
  const [squad, setSquad] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [formationCode, setFormationCode] = useState("");
  const [description, setDescription] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [positions, setPositions] = useState<FormationPosition[]>([]);
  const [selectedPosIndex, setSelectedPosIndex] = useState<number | null>(null);
  const [activeDragPlayerId, setActiveDragPlayerId] = useState<number | null>(null);

  const loadData = useCallback(() => {
    Promise.all([fetchClub(id), getClubPlayers(Number(id)), fetchFormation(formationId)])
      .then(([clubData, squadData, formationData]) => {
        setClub(clubData);
        setSquad(squadData);
        setName(formationData.name);
        setFormationCode(formationData.formation_code);
        setDescription(formationData.description ?? "");
        setIsDefault(formationData.is_default);
        setPositions(formationData.positions);
        setLoading(false);
      })
      .catch(() => {
        toast.error(t("formations.loadFailed"));
        setLoading(false);
      });
  }, [id, formationId, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const applyTemplate = (code: string) => {
    const tpl = DEFAULT_FORMATION_TEMPLATES.find((item) => item.code === code);
    if (!tpl) return;
    setName(tpl.name);
    setFormationCode(tpl.code);
    setDescription(t(tpl.descriptionKey));
    setPositions(
      tpl.positions.map((p) => ({
        player_id: null,
        position_code: p.position_code,
        x: p.x,
        y: p.y,
      }))
    );
    setSelectedPosIndex(null);
    toast.success(t("formations.templateApplied", { code: tpl.code }));
  };

  const handleUpdateCoords = (index: number, x: number, y: number) => {
    setPositions((prev) => {
      const next = [...prev];
      if (next[index]) {
        next[index] = { ...next[index], x, y };
      }
      return next;
    });
  };

  const handleAddPosition = () => {
    setPositions((prev) => [
      ...prev,
      { player_id: null, position_code: "CM", x: 50, y: 50 },
    ]);
    setSelectedPosIndex(positions.length);
  };

  const handleRemovePosition = (index: number) => {
    setPositions((prev) => prev.filter((_, i) => i !== index));
    setSelectedPosIndex(null);
  };

  const handleAssignPlayer = (slotIndex: number, playerId: number) => {
    setPositions((prev) => {
      if (slotIndex < 0 || slotIndex >= prev.length) return prev;
      const sourceIdx = prev.findIndex((p) => p.player_id === playerId);
      if (sourceIdx === slotIndex) return prev;
      const next = prev.map((p) => ({ ...p }));
      const targetOccupant = next[slotIndex].player_id ?? null;
      if (sourceIdx >= 0) {
        // Pemain sudah di lapangan: pindah / tukar dengan penghuni slot target
        next[sourceIdx].player_id = targetOccupant;
      }
      next[slotIndex].player_id = playerId;
      return next;
    });
  };

  const handleUnassignPlayer = (slotIndex: number) => {
    setPositions((prev) => {
      if (slotIndex < 0 || slotIndex >= prev.length) return prev;
      const next = prev.map((p) => ({ ...p }));
      next[slotIndex].player_id = null;
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error(t("formations.nameRequired"));
      return;
    }

    try {
      await updateFormation(formationId, {
        name,
        formation_code: formationCode,
        description: description || null,
        is_default: isDefault,
        positions: positions.map((p) => ({
          player_id: p.player_id,
          position_code: p.position_code,
          x: p.x,
          y: p.y,
        })),
      });
      toast.success(t("formations.updated"));
      router.push(`/clubs/${id}/formations`);
    } catch {
      toast.error(t("formations.updateFailed"));
    }
  };

  if (loading || !club) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[500px] rounded-2xl" />
      </div>
    );
  }

  const selectedPos = selectedPosIndex !== null ? positions[selectedPosIndex] : null;
  const assignedIds = new Set(
    positions.map((p) => p.player_id).filter((v): v is number => v != null)
  );
  const availablePlayers = squad.filter((p) => !assignedIds.has(p.id));
  const assignedCount = positions.filter((p) => p.player_id != null).length;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Button
          variant="ghost"
          size="sm"
          render={<Link href={`/clubs/${id}/formations`} />}
          className="-ml-2.5"
        >
          <ArrowLeft aria-hidden />
          {t("formations.backToFormations")}
        </Button>
        <Button type="submit">
          <Save aria-hidden />
          {t("formations.saveChanges")}
        </Button>
      </div>

      <div className="grid gap-6 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 xl:grid-cols-3">
        <div className="space-y-4">
          <h2 className="text-section font-semibold">{t("formations.settings")}</h2>

          <div className="space-y-2">
            <Label htmlFor="template">{t("formations.applyTemplate")}</Label>
            <div className="flex flex-wrap gap-1.5">
              {DEFAULT_FORMATION_TEMPLATES.map((tpl) => (
                <Button
                  key={tpl.code}
                  type="button"
                  variant={formationCode === tpl.code ? "default" : "outline"}
                  size="sm"
                  onClick={() => applyTemplate(tpl.code)}
                >
                  {tpl.code}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">{t("formations.nameLabel")}</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={255}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="code">{t("formations.codeLabel")}</Label>
            <Input
              id="code"
              value={formationCode}
              onChange={(e) => setFormationCode(e.target.value)}
              required
              maxLength={20}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">{t("formations.descLabel")}</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
              placeholder={t("formations.descPlaceholder")}
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="is_default"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="h-4 w-4 rounded border-foreground/20 text-primary focus:ring-primary"
            />
            <Label htmlFor="is_default" className="text-sm font-normal cursor-pointer">
              {t("formations.makeDefault")}
            </Label>
          </div>

          <div className="pt-4 border-t border-foreground/10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">
                {t("formations.slots", { count: positions.length })}
              </h3>
              <Button type="button" variant="outline" size="sm" onClick={handleAddPosition}>
                <Plus aria-hidden />
                {t("formations.addPosition")}
              </Button>
            </div>

            {selectedPos && selectedPosIndex !== null ? (
              <div className="rounded-xl bg-surface p-4 ring-1 ring-foreground/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase text-muted-foreground">
                    Slot #{selectedPosIndex + 1}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive h-7 px-2"
                    onClick={() => handleRemovePosition(selectedPosIndex)}
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" />
                    {t("common.delete")}
                  </Button>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">{t("formations.posCode")}</Label>
                  <Input
                    value={selectedPos.position_code}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPositions((prev) => {
                        const next = [...prev];
                        if (next[selectedPosIndex]) {
                          next[selectedPosIndex].position_code = val;
                        }
                        return next;
                      });
                    }}
                    maxLength={10}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">{t("formations.playerInSlot")}</Label>
                  <select
                    className="flex h-9 w-full rounded-md border border-foreground/20 bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    value={selectedPos.player_id ?? ""}
                    onChange={(e) => {
                      const playerId = e.target.value ? Number(e.target.value) : null;
                      if (playerId == null) {
                        handleUnassignPlayer(selectedPosIndex);
                      } else {
                        handleAssignPlayer(selectedPosIndex, playerId);
                      }
                    }}
                  >
                    <option value="">{t("formations.emptyOption")}</option>
                    {squad.map((player) => (
                      <option key={player.id} value={player.id}>
                        {player.jersey_number ? `#${player.jersey_number} - ` : ""}
                        {player.name} ({player.primary_position})
                        {assignedIds.has(player.id) && player.id !== selectedPos.player_id
                          ? t("formations.onPitch")
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic">
                {t("formations.clickHint")}
              </p>
            )}
          </div>
        </div>

        <div className="xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-section font-semibold">Tactical Board</h2>
            <span className="text-xs text-muted-foreground">
              {t("formations.boardHint")}
            </span>
          </div>
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
            <div className="min-w-0 flex-1">
              <FootballPitch
                positions={positions}
                squadPlayers={squad}
                selectedPositionIndex={selectedPosIndex}
                onSelectPosition={setSelectedPosIndex}
                onUpdatePositionCoords={handleUpdateCoords}
                onAssignPlayer={handleAssignPlayer}
                onUnassignPlayer={handleUnassignPlayer}
                activeDragPlayerId={activeDragPlayerId}
                onDragStateChange={setActiveDragPlayerId}
              />
            </div>
            <SquadListPanel
              players={availablePlayers}
              assignedCount={assignedCount}
              activeDragPlayerId={activeDragPlayerId}
              onDragStateChange={setActiveDragPlayerId}
              onAssignPlayer={handleAssignPlayer}
            />
          </div>
        </div>
      </div>
    </form>
  );
}
