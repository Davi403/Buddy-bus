import { useWindowDimensions } from 'react-native';
import { layout } from '../theme';

export function useResponsive() {
  const { width, height } = useWindowDimensions();

  const phone = width < layout.tabletBreakpoint;
  const tablet =
    width >= layout.tabletBreakpoint && width < layout.desktopBreakpoint;
  const desktop = width >= layout.desktopBreakpoint;
  const wide = width >= layout.wideBreakpoint;

  const pagePadding = desktop
    ? layout.pagePaddingDesktop
    : tablet
      ? layout.pagePaddingTablet
      : layout.pagePaddingMobile;

  const mainWidth = desktop ? width - layout.sidebarWidth : width;
  const pageWidth = Math.min(mainWidth, layout.maxWidth);
  const contentWidth = Math.max(0, pageWidth - pagePadding * 2);

  const gridColumns =
    contentWidth >= 980 ? 3 : contentWidth >= 660 ? 2 : 1;

  const gridItemWidth =
    gridColumns > 1
      ? Math.floor(
          (contentWidth - layout.gridGap * (gridColumns - 1)) / gridColumns
        )
      : contentWidth;

  return {
    width,
    height,
    phone,
    tablet,
    desktop,
    wide,
    short: height < 700,
    landscape: width > height,
    pagePadding,
    contentWidth,
    gridColumns,
    gridItemWidth,
  };
}
