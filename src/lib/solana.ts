import { Connection, PublicKey, Keypair, Transaction } from '@solana/web3.js';
import { AnchorProvider, Program, Wallet } from '@project-serum/anchor';
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddress, createTransferInstruction } from '@solana/spl-token';
import idl from '../idl/sukukfi.json';

// Solana configuration
export const SOLANA_RPC_URL = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com';
export const NETWORK = process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'devnet';
export const USDC_MINT = new PublicKey(process.env.NEXT_PUBLIC_USDC_MINT_ADDRESS || 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');
export const PROGRAM_ID = new PublicKey(process.env.NEXT_PUBLIC_SUKUKFI_PROGRAM_ID || 'SukukFi1111111111111111111111111111111111');

// Initialize connection
export const connection = new Connection(SOLANA_RPC_URL, 'confirmed');

// Program interface
export interface SukukFiProgram {
    initializeVenture: (args: {
        fundingGoal: number;
        profitSharePercentage: number;
        durationMonths: number;
        ventureBump: number;
    }) => Promise<string>;

    fundVenture: (args: {
        ventureAddress: PublicKey;
        amount: number;
    }) => Promise<string>;

    reportProfit: (args: {
        ventureAddress: PublicKey;
        profitAmount: number;
        verificationHash: Uint8Array;
        month: number;
    }) => Promise<string>;

    flagSuspiciousActivity: (args: {
        ventureAddress: PublicKey;
        reason: string;
        evidenceHash: Uint8Array;
    }) => Promise<string>;
}

// Initialize program
export async function getProgram(wallet: Wallet): Promise<Program<SukukFiProgram>> {
    const provider = new AnchorProvider(connection, wallet, {
        preflightCommitment: 'confirmed',
    });

    return new Program(idl as any, provider);
}

// Utility functions
export async function getAssociatedTokenAddressForMint(
    mint: PublicKey,
    owner: PublicKey
): Promise<PublicKey> {
    return await getAssociatedTokenAddress(mint, owner);
}

export async function createUsdcTransfer(
    from: PublicKey,
    to: PublicKey,
    amount: number,
    payer: PublicKey
): Promise<Transaction> {
    const fromTokenAccount = await getAssociatedTokenAddressForMint(USDC_MINT, from);
    const toTokenAccount = await getAssociatedTokenAddressForMint(USDC_MINT, to);

    const transaction = new Transaction().add(
        createTransferInstruction(
            fromTokenAccount,
            toTokenAccount,
            from,
            amount,
            [],
            TOKEN_PROGRAM_ID
        )
    );

    return transaction;
}

// Venture operations
export async function initializeVenture(
    wallet: Wallet,
    fundingGoal: number,
    profitSharePercentage: number,
    durationMonths: number
): Promise<string> {
    const program = await getProgram(wallet);

    const [venturePDA] = await PublicKey.findProgramAddress(
        [Buffer.from('venture'), wallet.publicKey.toBuffer()],
        program.programId
    );

    const [ownerProfilePDA] = await PublicKey.findProgramAddress(
        [Buffer.from('owner_profile'), wallet.publicKey.toBuffer()],
        program.programId
    );

    const tx = await program.methods
        .initializeVenture(
            new anchor.BN(fundingGoal),
            profitSharePercentage,
            durationMonths,
            // bump calculation would go here
        )
        .accounts({
            venture: venturePDA,
            ownerProfile: ownerProfilePDA,
            owner: wallet.publicKey,
            systemProgram: anchor.web3.SystemProgram.programId,
        })
        .rpc();

    return tx;
}

export async function fundVenture(
    wallet: Wallet,
    ventureAddress: PublicKey,
    amount: number
): Promise<string> {
    const program = await getProgram(wallet);

    const backerUsdcAccount = await getAssociatedTokenAddressForMint(USDC_MINT, wallet.publicKey);
    const ventureUsdcAccount = await getAssociatedTokenAddressForMint(USDC_MINT, ventureAddress);

    const tx = await program.methods
        .fundVenture(new anchor.BN(amount))
        .accounts({
            venture: ventureAddress,
            backer: wallet.publicKey,
            backerUsdc: backerUsdcAccount,
            ventureUsdc: ventureUsdcAccount,
            tokenProgram: TOKEN_PROGRAM_ID,
        })
        .rpc();

    return tx;
}

export async function reportProfit(
    wallet: Wallet,
    ventureAddress: PublicKey,
    profitAmount: number,
    verificationHash: Uint8Array,
    month: number
): Promise<string> {
    const program = await getProgram(wallet);

    const [ownerProfilePDA] = await PublicKey.findProgramAddress(
        [Buffer.from('owner_profile'), wallet.publicKey.toBuffer()],
        program.programId
    );

    const tx = await program.methods
        .reportProfit(
            new anchor.BN(profitAmount),
            verificationHash,
            month
        )
        .accounts({
            venture: ventureAddress,
            ownerProfile: ownerProfilePDA,
            owner: wallet.publicKey,
        })
        .rpc();

    return tx;
}

export async function flagSuspiciousActivity(
    wallet: Wallet,
    ventureAddress: PublicKey,
    reason: string,
    evidenceHash: Uint8Array
): Promise<string> {
    const program = await getProgram(wallet);

    const [flagPDA] = await PublicKey.findProgramAddress(
        [
            Buffer.from('flag'),
            ventureAddress.toBuffer(),
            wallet.publicKey.toBuffer()
        ],
        program.programId
    );

    const tx = await program.methods
        .flagSuspiciousActivity(reason, evidenceHash)
        .accounts({
            flag: flagPDA,
            venture: ventureAddress,
            reporter: wallet.publicKey,
            systemProgram: anchor.web3.SystemProgram.programId,
        })
        .rpc();

    return tx;
}
