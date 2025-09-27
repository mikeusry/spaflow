# SpaFlow Project Context

## Project Overview
SpaFlow is a Next.js 15 dashboard application for spa/hot tub retail analytics. Built with TypeScript, Tailwind CSS, and Flowbite React components, integrated with Supabase PostgreSQL database.

## Current Status (Session Ending)

### ✅ Completed This Session
- **Homepage Design Update**: Redesigned to match Flowbite UI patterns with modern header, navigation, and grid layout
- **Sales Team Performance**: Removed "(MTD)" label and limited display to top 10 reps
- **Metrics Reordering**: Changed card order to Today → WTD → MTD → YTD
- **WTD Revenue**: Added Week-to-Date revenue calculations with Monday as week start
- **Hydration Error Fix**: Converted Flowbite Table components to HTML elements in StorePerformance
- **Build Error Temp Fix**: Disabled HotTubInventory component due to parsing error

### 🚨 Critical Issue - Priority for Next Session
**MTD Calculation Accuracy**: Homepage shows incorrect MTD values (~$866K or $36K) while transactions page correctly sums all September daily totals to $2M+.

**Expected behavior**: MTD should equal sum of all September 2024 daily transaction totals (over $2M)
**Current behavior**: Shows significantly lower amounts
**Location**: `/src/hooks/useSalesData.ts` lines 162-190

### 🔧 Technical Details
- **Framework**: Next.js 15 with Turbopack
- **Database**: Supabase PostgreSQL
- **Key Tables**: `rb_transactions`, `rb_transaction_items`
- **Deduplication**: By `rb_transaction_id` field
- **Quote Filtering**: Excludes `transaction_type = 'Q'`

### 📁 Key Files Modified
- `/src/app/page.tsx` - Homepage layout redesign
- `/src/components/SalesTeamPerformance.tsx` - Removed MTD label, top 10 limit
- `/src/components/DailySalesOverview.tsx` - Added WTD, reordered metrics
- `/src/components/StorePerformance.tsx` - Fixed hydration with HTML tables
- `/src/hooks/useSalesData.ts` - MTD debugging attempts (STILL BROKEN)
- `/src/app/inventory/page.tsx` - Temporarily disabled HotTubInventory

### 🐛 Known Issues
1. **MTD Calculation**: Shows wrong values, needs investigation
2. **HotTubInventory**: Build parsing error at line 482, moved to backup
3. **Debug Logging**: Extensive console logs need cleanup after MTD fix

### 🎯 Next Session Priorities
1. **Fix MTD calculation** - Primary focus, compare with transactions page logic
2. **Restore HotTubInventory** - Fix parsing error and re-enable
3. **Clean up debug logs** - Remove console statements from useSalesData
4. **Test all functionality** - Ensure no regressions

### 💡 MTD Debugging Notes
- Tried multiple query approaches: date filtering, limits, deduplication
- Added SQL RPC function test for September totals
- Issue likely in query logic or filtering, not database data
- Reference working logic in `/src/hooks/useGroupedTransactions.ts`

### 🔄 Development Commands
- `npm run dev` - Development server (currently running)
- `npm run build` - Production build
- `npm run lint` - ESLint check
- Database: Supabase project connected

---
*Last updated: Session ending - MTD calculation issue unresolved*