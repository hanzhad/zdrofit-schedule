import type { FC } from 'react'
import { useMemo, useState } from 'react'
import type { Club } from '@/types'
import { cn } from '@/shared/cn'
import Button from '@/shared/Button'

type ClubSelectorProps = {
  clubs: Club[]
  loading: boolean
  selectedClubIds: number[]
  favoriteClubIds: number[]
  onToggleClub: (clubId: number) => void
  onToggleFavorite: (clubId: number) => void
  onContinue: () => void
}

type ClubRowProps = {
  club: Club
  selected: boolean
  favorite: boolean
  onToggleClub: (clubId: number) => void
  onToggleFavorite: (clubId: number) => void
}

const ClubRow: FC<ClubRowProps> = ({ club, selected, favorite, onToggleClub, onToggleFavorite }) => (
  <div
    onClick={() => onToggleClub(club.Id)}
    className={cn(
      'flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer group',
      selected ? 'border-accent bg-accent-dim' : 'border-border bg-surface hover:bg-sc'
    )}
  >
    <div className="flex flex-col">
      <span className="text-[15px] font-semibold text-text">{club.FullName}</span>
      <span className="text-dim text-[13px]">{club.Address}</span>
    </div>
    <div className="flex items-center gap-3 shrink-0">
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          onToggleFavorite(club.Id)
        }}
        className="p-1 -m-1 rounded-full hover:bg-sh transition-colors cursor-pointer"
        aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
        title={favorite ? 'Remove from favorites' : 'Add to favorites'}
      >
        <span
          className={cn(
            'material-symbols-outlined text-[20px]',
            favorite ? 'is-filled text-amber' : 'text-dim group-hover:text-muted'
          )}
        >
          star
        </span>
      </button>
      <div
        className={cn(
          'w-6 h-6 rounded-full border-2 flex items-center justify-center',
          selected
            ? 'border-accent bg-accent'
            : 'border-border2 bg-transparent group-hover:border-muted'
        )}
      >
        {selected && (
          <span className="material-symbols-outlined text-[16px] text-white font-bold">
            check
          </span>
        )}
      </div>
    </div>
  </div>
)

const ClubSelector: FC<ClubSelectorProps> = (props) => {
  const { clubs, loading, selectedClubIds, favoriteClubIds, onToggleClub, onToggleFavorite, onContinue } =
    props
  const [search, setSearch] = useState('')

  const { favoriteClubs, cityGroups } = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    const filtered = query
      ? clubs.filter((club) =>
          [club.Name, club.FullName, club.Address, club.City.Name]
            .join(' ')
            .toLocaleLowerCase()
            .includes(query)
        )
      : clubs

    const favoriteClubs = filtered
      .filter((club) => favoriteClubIds.includes(club.Id))
      .sort((a, b) => a.FullName.localeCompare(b.FullName))

    const groups = new Map<string, Club[]>()
    for (const club of filtered) {
      if (favoriteClubIds.includes(club.Id)) continue
      const cityClubs = groups.get(club.City.Name) ?? []
      cityClubs.push(club)
      groups.set(club.City.Name, cityClubs)
    }

    const cityGroups = [...groups.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([city, cityClubs]) => ({
        city,
        clubs: [...cityClubs].sort((a, b) => a.FullName.localeCompare(b.FullName)),
      }))

    return { favoriteClubs, cityGroups }
  }, [clubs, search, favoriteClubIds])

  const selectedCount = selectedClubIds.length

  return (
    <div className="flex flex-col min-h-screen">
      <main className="grow pb-28 px-4">
        <div className="max-w-[720px] mx-auto pt-8">
          <div className="mb-8">
            <h2 className="font-sans text-[32px] font-bold leading-tight mb-2">
              Choose your gyms
            </h2>
            <p className="text-dim text-[15px]">
              Select the Zdrofit locations you train at. You can change this later.
            </p>
          </div>

          <div className="relative mb-8">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-dim text-[20px]">
              search
            </span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              type="text"
              placeholder="Search by name, city, or address..."
              className="w-full bg-surface border border-border rounded-xl py-3.5 pl-12 pr-4 text-text placeholder:text-dim/70 focus-accent transition-all"
            />
          </div>

          <div className="space-y-8">
            {favoriteClubs.length > 0 && (
              <section>
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-amber flex items-center gap-1.5">
                    <span className="material-symbols-outlined is-filled text-[14px]">star</span>
                    Favorites
                  </span>
                  <div className="h-px grow bg-border" />
                </div>
                <div className="space-y-3">
                  {favoriteClubs.map((club) => (
                    <ClubRow
                      key={club.Id}
                      club={club}
                      selected={selectedClubIds.includes(club.Id)}
                      favorite
                      onToggleClub={onToggleClub}
                      onToggleFavorite={onToggleFavorite}
                    />
                  ))}
                </div>
              </section>
            )}
            {cityGroups.map(({ city, clubs: cityClubs }) => (
              <section key={city}>
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-accent">
                    {city}
                  </span>
                  <div className="h-px grow bg-border" />
                </div>
                <div className="space-y-3">
                  {cityClubs.map((club) => (
                    <ClubRow
                      key={club.Id}
                      club={club}
                      selected={selectedClubIds.includes(club.Id)}
                      favorite={false}
                      onToggleClub={onToggleClub}
                      onToggleFavorite={onToggleFavorite}
                    />
                  ))}
                </div>
              </section>
            ))}
            {cityGroups.length === 0 && favoriteClubs.length === 0 && (
              <p className="text-dim text-[15px] text-center py-8">
                {loading && clubs.length === 0 ? 'Loading gyms…' : 'No gyms match your search.'}
              </p>
            )}
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 w-full bg-surface border-t border-border py-4 px-6 z-50">
        <div className="max-w-[720px] mx-auto flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-[15px] font-semibold text-text">
              {selectedCount} {selectedCount === 1 ? 'gym' : 'gyms'} selected
            </span>
            <span className="text-[12px] text-dim">You can edit this list anytime</span>
          </div>
          <Button onClick={onContinue} disabled={selectedCount === 0} className="shrink-0">
            <span className="flex items-center gap-2">
              Continue
              <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
            </span>
          </Button>
        </div>
      </footer>
    </div>
  )
}

export default ClubSelector
