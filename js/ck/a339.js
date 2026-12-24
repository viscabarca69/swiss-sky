// Cockpit der L-330neo (16.26): A330 und A340 haben beim Vorbild fast dasselbe Cockpit – hier mit zwei Schubhebeln, zwei Triebwerkschaltern und zwei Generatoren.
// Das Netz entsteht aus dem A340-Cockpit (FlightGear, GPL v2), ohne die Teile der äusseren Triebwerke (tools/cockpit/cks.json «a339»).
import {basis} from '../ck_basis.js';
import {bau} from './a343.js';
import {FN} from './a339fn.js';
const C=bau({I:[0,1],GEN:['IDG2','IDG3'],CUT:['Lcutoff','Rcutoff'],FEU:i=>`Eng${i+2}FireGuard`,ff:[520,5600],gt:'Generatoren 1 und 2 EIN'});
export const start=o=>basis({...o,C,FN});
