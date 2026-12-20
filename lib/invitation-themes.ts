export type ThemeId = "rose" | "royal-gold" | "classic";
export type InvitationTheme = {
  id: ThemeId; name: string; label: string; description: string;
  page: string; background: string; paper: string; accent: string;
  accentSoft: string; ink: string; muted: string; floral: string; gold: string;
};
export const themeList: InvitationTheme[] = [
  { id:"rose", name:"Rose", label:"روز الوردي", description:"وردي فاخر ولمسات ذهبية", page:"#F7E7E8", background:"#F7E7E8", paper:"#FDF8F8", accent:"#D89A9E", accentSoft:"#F7E7E8", ink:"#49383B", muted:"#8D777A", floral:"#D89A9E", gold:"#C5A059" },
  { id:"royal-gold", name:"Royal", label:"رويال الذهبي", description:"ذهبي ملكي وعاجي", page:"#F3EBDD", background:"#F3EBDD", paper:"#FFFCF5", accent:"#A9874D", accentSoft:"#EFE5D1", ink:"#51452F", muted:"#8B806D", floral:"#C8B17E", gold:"#C5A059" },
  { id:"classic", name:"Classic", label:"كلاسيك", description:"عاجي هادئ", page:"#F1EEE7", background:"#F1EEE7", paper:"#FFFEFA", accent:"#8E806E", accentSoft:"#EAE5DC", ink:"#49443D", muted:"#82796E", floral:"#C5B8A4", gold:"#B7A27A" },
];
export const invitationThemes = Object.fromEntries(themeList.map(theme => [theme.id, theme])) as Record<ThemeId, InvitationTheme>;
export function getInvitationTheme(id: string): InvitationTheme {
  return invitationThemes[id === "royal" ? "royal-gold" : id as ThemeId] ?? invitationThemes.rose;
}
