# FY26 CEF Weekly Monitoring Dashboard

A web-based dashboard for tracking FY26 Accelerated Targets at the CEF (Community Engagement Facilitator) level.

## 🌐 Live Dashboard

Once deployed to GitHub Pages, access at: `https://[your-username].github.io/fy26-dashboard/`

## 👥 User Roles

### Admin (You)
- **Login**: Enter password `admin2026` on the login page
- **Access**: Full editing rights
  - Enter weekly actuals for all CEFs
  - Assign backlog to specific CEFs
  - View all scorecards and heatmaps
  - Export data to Excel/JSON
  - Import data from file

### CEF View (Read-Only)
- **No login required** for CEF view
- CEFs can only see:
  - Their own scorecard (progress only)
  - Weekly heatmap (read-only)
  - Cannot edit any data

## 📊 CEF Target Assignments

| SNU | CEF | Share |
|-----|-----|-------|
| **Mizan Aman** | Wassihun | 60% |
| | Sintayehu | 40% |
| **Tepi** | Enatnesh | 60% |
| | Eliyas | 40% |
| **Bonga** | Zewdu | 50% |
| | Bethelham | 50% |

## 📅 Week Structure (June W1 Merged into W2)

| Week | Period | Status |
|------|--------|--------|
| **June W2** | Jun 8-14 | **Start Here** |
| June W3 | Jun 15-21 | |
| June W4 | Jun 22-30 | |
| July W1-W4 | Jul 1-31 | |
| August W1-W4 | Aug 1-31 | |

## 🚀 Deployment to GitHub Pages

### Step 1: Create GitHub Repository
1. Go to [GitHub](https://github.com) and create a new repository named `fy26-dashboard`
2. Make it **Public** (required for free GitHub Pages)

### Step 2: Upload Files
Upload all files from this project to your repository:
- `index.html`
- `js/data.js`
- `js/admin.js`
- `js/cef.js`
- `.github/workflows/deploy.yml`

### Step 3: Enable GitHub Pages
1. Go to repository **Settings** → **Pages**
2. Under **Build and deployment**:
   - Source: **GitHub Actions**
3. The workflow will automatically deploy on next push

### Step 4: Access Dashboard
- **Admin**: `https://[your-username].github.io/fy26-dashboard/` → Login with `admin2026`
- **CEF View**: Same URL, click "CEF View (No Login)"

## 💾 Data Management

### Saving Data
- Data auto-saves to browser **localStorage** every 2 seconds
- Click **"Save All Data"** to force save
- Data persists across browser sessions

### Sharing Data Between Devices
1. **Export**: Click **"Export Data"** → downloads JSON file
2. **Share**: Send JSON file to other admin
3. **Import**: Other admin clicks **"Import Data"** → selects JSON file

### Backlog Management
- When a CEF doesn't meet weekly target, backlog shows in **red**
- Go to **Backlog Manager** tab
- Use dropdown to assign backlog to:
  - Same CEF (default)
  - Other CEF in same SNU
- Backlog automatically adds to next week's target

## 🎨 Color Legend

| Color | Meaning |
|-------|---------|
| 🟢 Green | On Track (≥80%) |
| 🟠 Orange | At Risk (50-79%) |
| 🔴 Red | Off Track (<50%) or Backlog |
| 🟡 Yellow | Editable input cells |

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

Works offline once loaded. No internet required after first load.

## 🔒 Security Notes

- Admin password is client-side only (not secure for production)
- For production, implement server-side authentication
- CEF view is truly read-only (no editing possible)
- All data stored locally in user's browser

## 🛠️ Customization

To change admin password, edit `js/data.js`:
```javascript
const ADMIN_PASS = 'your-new-password';
```

## 📞 Support

For issues or questions, contact the dashboard administrator.
