# Player Management Components

Komponen-komponen untuk mengelola pemain dalam aplikasi Fotzet.

## Komponen

### PlayerAvatar
Avatar komponen untuk menampilkan foto pemain atau inisial.

**Props:**
- `name: string` - Nama pemain
- `photoPath?: string | null` - Path ke foto pemain
- `size?: 'sm' | 'md' | 'lg'` - Ukuran avatar (default: 'md')
- `className?: string` - Custom className

**Usage:**
```tsx
<PlayerAvatar name="Cristiano Ronaldo" photoPath="/path/to/photo.jpg" size="md" />
```

### PlayerTable
Tabel untuk menampilkan daftar pemain dengan fungsi edit dan delete.

**Props:**
- `players: Player[]` - Array data pemain
- `onEdit: (player: Player) => void` - Handler untuk edit pemain
- `onDelete: (player: Player) => void` - Handler untuk delete pemain
- `onRowClick?: (player: Player) => void` - Handler saat row diklik (optional)

**Features:**
- Menampilkan foto/avatar pemain
- Posisi dengan badge
- Kalkulasi umur otomatis
- Tinggi dan berat badan
- Preferred foot
- Dropdown menu untuk actions
- Hover state yang smooth
- Empty state handling

**Usage:**
```tsx
<PlayerTable
  players={players}
  onEdit={handleEdit}
  onDelete={handleDelete}
  onRowClick={handleRowClick}
/>
```

### PlayerFormDialog
Dialog form untuk menambah atau edit pemain.

**Props:**
- `open: boolean` - Status dialog terbuka/tertutup
- `onOpenChange: (open: boolean) => void` - Handler perubahan status dialog
- `onSubmit: (data: CreatePlayerSchema) => Promise<void>` - Handler submit form
- `player?: Player | null` - Data pemain untuk edit mode (optional)
- `isLoading?: boolean` - Status loading saat submit

**Features:**
- Photo upload dengan preview
- Form validation dengan Zod
- Support create dan edit mode
- File upload handling
- Error handling per field
- Responsive layout

**Fields:**
- Photo (optional)
- Name (required)
- Primary Position (required)
- Date of Birth (optional)
- Height in cm (optional)
- Weight in kg (optional)
- Preferred Foot (optional)

**Usage:**
```tsx
<PlayerFormDialog
  open={dialogOpen}
  onOpenChange={setDialogOpen}
  onSubmit={handleSubmit}
  player={editingPlayer}
  isLoading={isSubmitting}
/>
```

## Data Flow

1. **Load Data**: Component mount → fetch players dari API
2. **Display**: Render PlayerTable dengan data
3. **Search & Filter**: Filter data secara client-side
4. **Create**: Klik "Add Player" → buka PlayerFormDialog → submit → refresh data
5. **Edit**: Klik dropdown → Edit → buka PlayerFormDialog dengan data → submit → update data
6. **Delete**: Klik dropdown → Delete → konfirmasi → delete → refresh data

## API Integration

Komponen menggunakan API client dari `@/lib/api/players.ts`:

- `getPlayers()` - Fetch semua pemain
- `createPlayer(data)` - Create pemain baru
- `updatePlayer(id, data)` - Update pemain
- `deletePlayer(id)` - Delete pemain

## Styling

Komponen mengikuti design system Fotzet:
- Dark theme
- Rounded corners (12-20px)
- Smooth transitions
- Soft colors dengan aksen hijau
- Spacing yang konsisten

## TODO

### Completed ✅
- [x] Toast notifications untuk feedback
- [x] Player detail sheet untuk melihat detail lengkap
- [x] Loading skeletons untuk better UX
- [x] Transfer dialog untuk transfer pemain antar klub

### Future Enhancements
- [ ] Add clubs API integration untuk transfer dropdown
- [ ] Add pagination untuk large datasets
- [ ] Secondary positions editor in form
- [ ] Custom attributes editor
- [ ] Player search with debounce
- [ ] Bulk actions (multi-select)
- [ ] Export players to CSV/PDF
- [ ] Player comparison view
- [ ] Player statistics/history
- [ ] Image crop/resize on upload
- [ ] Drag-and-drop photo upload
