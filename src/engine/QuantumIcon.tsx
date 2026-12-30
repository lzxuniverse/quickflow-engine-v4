import React from 'react';
import type {QuantumIconKind} from './types';
import {ProofArtwork,TechnicalArtwork} from './ProofArtwork';

/** Shared sculpted artwork for every legacy and architecture composition. */
export const QuantumIcon:React.FC<{kind:QuantumIconKind;uid:string;isActive?:boolean}>=({kind})=>kind==='user'?<ProofArtwork subject="user"/>:<TechnicalArtwork kind={kind}/>;
