import React from 'react';
import { Investigator } from '../../../../types';
import { uploadImage } from '../../../../utils/upload';
import StatusBar from './StatusBar';

interface ProfileSectionProps {
  investigator: Investigator;
  canEdit: boolean;
  persistUpdate: (updated: Investigator) => void;
  handleRollCheck: (label: string, target: number) => void;
}

const ProfileSection: React.FC<ProfileSectionProps> = ({
  investigator,
  canEdit,
  persistUpdate,
  handleRollCheck,
}) => {
  return (
    <div className="flex gap-6 items-start">
      {/* Foto / Retrato do Investigador */}
      <div className="relative w-28 h-36 bg-[#16201a] border border-[#25362a] rounded overflow-hidden flex flex-col items-center justify-center shrink-0 group shadow-md">
        {investigator.avatarUrl ? (
          <>
            <img
              src={investigator.avatarUrl}
              alt={investigator.name}
              className="w-full h-full object-cover"
            />
            {canEdit && (
              <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-2">
                <label className="cursor-pointer px-2 py-1 bg-[#1e3325] hover:bg-[#284733] border border-[#3fa35e] text-[#d0d8d2] text-[10px] font-mono rounded text-center w-full">
                  Trocar Foto
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const url = await uploadImage(file);
                        persistUpdate({ ...investigator, avatarUrl: url });
                      } catch (err) {
                        console.error('[AVATAR UPLOAD] Erro:', err);
                      }
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => persistUpdate({ ...investigator, avatarUrl: undefined })}
                  className="px-2 py-0.5 bg-red-950/80 hover:bg-red-900 border border-red-700/60 text-red-300 text-[10px] font-mono rounded w-full"
                >
                  Remover
                </button>
              </div>
            )}
          </>
        ) : (
          <label className={`w-full h-full flex flex-col items-center justify-center gap-1.5 p-2 text-center transition-colors ${
            canEdit ? 'cursor-pointer hover:bg-[#1a251e]' : 'cursor-default'
          }`}>
            <span className="text-3xl font-serif text-[#86a68f]">
              {investigator.name.trim().charAt(0).toUpperCase()}
            </span>
            <span className="text-[#5a6b61] text-[10px] uppercase tracking-wider flex items-center gap-1">
              <span>📷</span>
              <span>{canEdit ? '+ Foto' : 'Sem Foto'}</span>
            </span>
            {canEdit && (
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const url = await uploadImage(file);
                    persistUpdate({ ...investigator, avatarUrl: url });
                  } catch (err) {
                    console.error('[AVATAR UPLOAD] Erro:', err);
                  }
                }}
              />
            )}
          </label>
        )}
      </div>

      <div className="flex-1 flex flex-col gap-3">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-serif text-[#d0d8d2]">{investigator.name}</h1>
            <h2 className="text-xs text-[#8a9990] uppercase tracking-widest">{investigator.occupation}</h2>
          </div>
          <div className="text-right text-[11px] text-[#5a6b61]">
            <div>
              Idade: <span className="text-[#a6b1a8]">{investigator.age ?? 32}</span>
              {investigator.gender ? ` • ${investigator.gender}` : ''}
            </div>
            <div>
              Residência: <span className="text-[#a6b1a8]">{investigator.residence ?? 'Boston, MA'}</span>
            </div>
          </div>
        </div>

        {/* Barras de Status Vitais */}
        <div className="grid grid-cols-2 gap-4">
          <StatusBar
            label="Pontos de Vida (PV)"
            current={investigator.hp.current}
            max={investigator.hp.max}
            colorClass="bg-red-900"
            readOnly={!canEdit}
            onChange={(next) =>
              persistUpdate({ ...investigator, hp: { ...investigator.hp, current: next } })
            }
          />
          <StatusBar
            label="Sanidade (SAN)"
            current={investigator.sanity.current}
            max={investigator.sanity.max}
            colorClass="bg-blue-900"
            readOnly={!canEdit}
            onChange={(next) =>
              persistUpdate({ ...investigator, sanity: { ...investigator.sanity, current: next } })
            }
          />
          <StatusBar
            label="Pontos de Magia (PM)"
            current={investigator.magicPoints.current}
            max={investigator.magicPoints.max}
            colorClass="bg-purple-900"
            readOnly={!canEdit}
            onChange={(next) =>
              persistUpdate({
                ...investigator,
                magicPoints: { ...investigator.magicPoints, current: next },
              })
            }
          />

          <div className="flex flex-col w-full">
            <div className="flex justify-between items-center text-xs mb-1">
              <span
                onClick={() => canEdit && handleRollCheck('Sorte', investigator.luck)}
                className={`text-xs uppercase tracking-wider ${
                  canEdit
                    ? 'text-[#8a9990] hover:text-[#d0d8d2] cursor-pointer'
                    : 'text-[#5a6b61] cursor-default'
                }`}
                title={canEdit ? 'Clique para rolar Sorte' : 'Modo Observador (Apenas Leitura)'}
              >
                Sorte {canEdit && '🎲'}
              </span>
              <div className="flex items-center gap-1.5 font-mono text-[#d0d8d2]">
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => persistUpdate({ ...investigator, luck: Math.max(0, investigator.luck - 1) })}
                    className="px-1 text-[#5a6b61] hover:text-[#d0d8d2]"
                    title="Reduzir 1"
                  >
                    -
                  </button>
                )}
                <span>{investigator.luck}</span>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => persistUpdate({ ...investigator, luck: Math.min(99, investigator.luck + 1) })}
                    className="px-1 text-[#5a6b61] hover:text-[#d0d8d2]"
                    title="Aumentar 1"
                  >
                    +
                  </button>
                )}
              </div>
            </div>
            <div className="h-1.5 w-full bg-[#121615] rounded border border-[#1a201e] overflow-hidden">
              <div
                className="h-full bg-emerald-900 transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, investigator.luck))}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSection;
