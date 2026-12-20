export type InvitationTheme = { id:string; name:string; description:string; page:string; paper:string; accent:string; accentSoft:string; ink:string; muted:string; floral:string };
export const invitationThemes: InvitationTheme[] = [
 {id:"rose",name:"Rose",description:"وردي فاخر ولمسات ذهبية",page:"#f4e9e7",paper:"#fffaf7",accent:"#b77b78",accentSoft:"#f2dfdc",ink:"#573e40",muted:"#927b78",floral:"#d7aaa3"},
 {id:"royal",name:"Royal",description:"ذهبي ملكي وعاجي",page:"#eee8dc",paper:"#fffdf6",accent:"#a9874d",accentSoft:"#f2ead8",ink:"#51452f",muted:"#8b806d",floral:"#c8b17e"},
 {id:"classic",name:"Classic",description:"عاجي هادئ",page:"#f1eee7",paper:"#fffefa",accent:"#8e806e",accentSoft:"#eae5dc",ink:"#49443d",muted:"#82796e",floral:"#c5b8a4"},
];
export function getInvitationTheme(id:string){return invitationThemes.find(theme=>theme.id===id)??invitationThemes[0];}
