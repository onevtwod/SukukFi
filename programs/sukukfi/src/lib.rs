use anchor_lang::prelude::*;

declare_id!("SukukFi1111111111111111111111111111111111");

#[program]
pub mod sukukfi {
    use super::*;

    // Initialize a new venture
    pub fn initialize_venture(
        ctx: Context<InitializeVenture>,
        funding_goal: u64,
        profit_share_percentage: u8,
        duration_months: u8,
        venture_bump: u8,
    ) -> Result<()> {
        let venture = &mut ctx.accounts.venture;
        let owner = &ctx.accounts.owner;
        
        // Initialize venture with trust level based on owner's history
        let trust_level = get_owner_trust_level(&ctx.accounts.owner_profile)?;
        
        venture.owner = owner.key();
        venture.funding_goal = funding_goal;
        venture.profit_share_percentage = profit_share_percentage;
        venture.duration_months = duration_months;
        venture.amount_raised = 0;
        venture.trust_level = trust_level;
        venture.status = VentureStatus::Active;
        venture.created_at = Clock::get()?.unix_timestamp;
        venture.bump = venture_bump;
        
        // Set initial funding limit based on trust level
        venture.max_funding_limit = get_funding_limit_for_trust_level(trust_level);
        
        Ok(())
    }

    // Fund a venture
    pub fn fund_venture(
        ctx: Context<FundVenture>,
        amount: u64,
    ) -> Result<()> {
        let venture = &mut ctx.accounts.venture;
        let backer = &ctx.accounts.backer;
        
        require!(venture.status == VentureStatus::Active, ErrorCode::VentureNotActive);
        require!(venture.amount_raised + amount <= venture.funding_goal, ErrorCode::ExceedsFundingGoal);
        
        // Transfer USDC from backer to venture escrow
        let transfer_instruction = anchor_spl::token::Transfer {
            from: ctx.accounts.backer_usdc.to_account_info(),
            to: ctx.accounts.venture_usdc.to_account_info(),
            authority: ctx.accounts.backer.to_account_info(),
        };
        
        let cpi_ctx = CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            transfer_instruction,
        );
        
        anchor_spl::token::transfer(cpi_ctx, amount)?;
        
        // Update venture state
        venture.amount_raised += amount;
        
        // Record backer contribution
        let backer_record = BackerRecord {
            backer: backer.key(),
            amount: amount,
            timestamp: Clock::get()?.unix_timestamp,
        };
        
        venture.backers.push(backer_record);
        
        // Check if funding goal is reached
        if venture.amount_raised >= venture.funding_goal {
            venture.status = VentureStatus::FullyFunded;
        }
        
        Ok(())
    }

    // Report profit with verification
    pub fn report_profit(
        ctx: Context<ReportProfit>,
        profit_amount: u64,
        verification_hash: [u8; 32], // Hash of bank statement/receipt
        month: u8,
    ) -> Result<()> {
        let venture = &mut ctx.accounts.venture;
        let owner = &ctx.accounts.owner;
        
        require!(venture.owner == owner.key(), ErrorCode::Unauthorized);
        require!(venture.status == VentureStatus::FullyFunded, ErrorCode::VentureNotFullyFunded);
        
        // Verify this is a new month
        let current_time = Clock::get()?.unix_timestamp;
        let month_start = venture.created_at + (month as i64 * 30 * 24 * 60 * 60); // Approximate month
        
        require!(current_time >= month_start, ErrorCode::InvalidMonth);
        require!(!venture.reported_months.contains(&month), ErrorCode::MonthAlreadyReported);
        
        // Store verification hash for later review
        venture.verification_hashes.push(verification_hash);
        venture.reported_months.push(month);
        
        // Calculate profit distribution
        let total_profit_share = (profit_amount * venture.profit_share_percentage as u64) / 100;
        
        // Distribute profits to backers proportionally
        for backer_record in &venture.backers {
            let backer_share = (total_profit_share * backer_record.amount) / venture.amount_raised;
            
            // Transfer profit share to backer (simplified - in real implementation, use CPI)
            // This would require proper token transfer implementation
        }
        
        // Update trust level based on consistent reporting
        update_trust_level(&mut ctx.accounts.owner_profile, true)?;
        
        Ok(())
    }

    // Flag suspicious activity
    pub fn flag_suspicious_activity(
        ctx: Context<FlagActivity>,
        reason: String,
        evidence_hash: [u8; 32],
    ) -> Result<()> {
        let flag = &mut ctx.accounts.flag;
        let reporter = &ctx.accounts.reporter;
        
        flag.venture = ctx.accounts.venture.key();
        flag.reporter = reporter.key();
        flag.reason = reason;
        flag.evidence_hash = evidence_hash;
        flag.timestamp = Clock::get()?.unix_timestamp;
        flag.status = FlagStatus::UnderReview;
        
        // Increment flag count for venture
        ctx.accounts.venture.flag_count += 1;
        
        // If too many flags, temporarily suspend venture
        if ctx.accounts.venture.flag_count >= 3 {
            ctx.accounts.venture.status = VentureStatus::UnderReview;
        }
        
        Ok(())
    }

    // Review profit report
    pub fn review_profit_report(
        ctx: Context<ReviewProfit>,
        approval: bool,
        reviewer_notes: String,
    ) -> Result<()> {
        let review = &mut ctx.accounts.review;
        let reviewer = &ctx.accounts.reviewer;
        
        review.venture = ctx.accounts.venture.key();
        review.reviewer = reviewer.key();
        review.approval = approval;
        review.notes = reviewer_notes;
        review.timestamp = Clock::get()?.unix_timestamp;
        
        if !approval {
            // Penalize owner for false reporting
            penalize_owner(&mut ctx.accounts.owner_profile)?;
            ctx.accounts.venture.trust_level = 
                std::cmp::max(0, ctx.accounts.venture.trust_level - 1);
        }
        
        Ok(())
    }
}

// Helper functions
fn get_owner_trust_level(owner_profile: &OwnerProfile) -> Result<u8> {
    Ok(owner_profile.trust_level)
}

fn get_funding_limit_for_trust_level(trust_level: u8) -> u64 {
    match trust_level {
        0 => 500,    // New users: RM 500 max
        1 => 1000,   // Basic trust: RM 1,000 max
        2 => 2000,   // Good trust: RM 2,000 max
        3 => 3000,   // High trust: RM 3,000 max
        4 => 5000,   // Maximum trust: RM 5,000 max
        _ => 500,
    }
}

fn update_trust_level(owner_profile: &mut OwnerProfile, successful_report: bool) -> Result<()> {
    if successful_report {
        owner_profile.successful_reports += 1;
        // Increase trust level after 3 successful reports
        if owner_profile.successful_reports % 3 == 0 {
            owner_profile.trust_level = std::cmp::min(4, owner_profile.trust_level + 1);
        }
    } else {
        owner_profile.failed_reports += 1;
        // Decrease trust level after 2 failed reports
        if owner_profile.failed_reports % 2 == 0 {
            owner_profile.trust_level = std::cmp::max(0, owner_profile.trust_level - 1);
        }
    }
    Ok(())
}

fn penalize_owner(owner_profile: &mut OwnerProfile) -> Result<()> {
    owner_profile.failed_reports += 1;
    owner_profile.trust_level = std::cmp::max(0, owner_profile.trust_level - 1);
    Ok(())
}

// Account structures
#[derive(Accounts)]
#[instruction(venture_bump: u8)]
pub struct InitializeVenture<'info> {
    #[account(
        init,
        payer = owner,
        space = 8 + Venture::INIT_SPACE,
        seeds = [b"venture", owner.key().as_ref()],
        bump = venture_bump
    )]
    pub venture: Account<'info, Venture>,
    
    #[account(
        init_if_needed,
        payer = owner,
        space = 8 + OwnerProfile::INIT_SPACE,
        seeds = [b"owner_profile", owner.key().as_ref()],
        bump
    )]
    pub owner_profile: Account<'info, OwnerProfile>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct FundVenture<'info> {
    #[account(mut)]
    pub venture: Account<'info, Venture>,
    
    #[account(mut)]
    pub backer: Signer<'info>,
    
    #[account(mut)]
    pub backer_usdc: Account<'info, anchor_spl::token::TokenAccount>,
    
    #[account(mut)]
    pub venture_usdc: Account<'info, anchor_spl::token::TokenAccount>,
    
    pub token_program: Program<'info, anchor_spl::token::Token>,
}

#[derive(Accounts)]
pub struct ReportProfit<'info> {
    #[account(mut)]
    pub venture: Account<'info, Venture>,
    
    #[account(mut)]
    pub owner_profile: Account<'info, OwnerProfile>,
    
    pub owner: Signer<'info>,
}

#[derive(Accounts)]
pub struct FlagActivity<'info> {
    #[account(
        init,
        payer = reporter,
        space = 8 + Flag::INIT_SPACE,
        seeds = [b"flag", venture.key().as_ref(), reporter.key().as_ref()],
        bump
    )]
    pub flag: Account<'info, Flag>,
    
    #[account(mut)]
    pub venture: Account<'info, Venture>,
    
    #[account(mut)]
    pub reporter: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ReviewProfit<'info> {
    #[account(
        init,
        payer = reviewer,
        space = 8 + Review::INIT_SPACE,
        seeds = [b"review", venture.key().as_ref(), reviewer.key().as_ref()],
        bump
    )]
    pub review: Account<'info, Review>,
    
    #[account(mut)]
    pub venture: Account<'info, Venture>,
    
    #[account(mut)]
    pub owner_profile: Account<'info, OwnerProfile>,
    
    #[account(mut)]
    pub reviewer: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

// Data structures
#[account]
#[derive(InitSpace)]
pub struct Venture {
    pub owner: Pubkey,
    pub funding_goal: u64,
    pub profit_share_percentage: u8,
    pub duration_months: u8,
    pub amount_raised: u64,
    pub trust_level: u8,
    pub status: VentureStatus,
    pub created_at: i64,
    pub bump: u8,
    pub max_funding_limit: u64,
    pub flag_count: u8,
    pub backers: Vec<BackerRecord>,
    pub verification_hashes: Vec<[u8; 32]>,
    pub reported_months: Vec<u8>,
}

#[account]
#[derive(InitSpace)]
pub struct OwnerProfile {
    pub owner: Pubkey,
    pub trust_level: u8,
    pub successful_reports: u32,
    pub failed_reports: u32,
    pub total_ventures: u32,
    pub created_at: i64,
}

#[account]
#[derive(InitSpace)]
pub struct BackerRecord {
    pub backer: Pubkey,
    pub amount: u64,
    pub timestamp: i64,
}

#[account]
#[derive(InitSpace)]
pub struct Flag {
    pub venture: Pubkey,
    pub reporter: Pubkey,
    pub reason: String,
    pub evidence_hash: [u8; 32],
    pub timestamp: i64,
    pub status: FlagStatus,
}

#[account]
#[derive(InitSpace)]
pub struct Review {
    pub venture: Pubkey,
    pub reviewer: Pubkey,
    pub approval: bool,
    pub notes: String,
    pub timestamp: i64,
}

// Enums
#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum VentureStatus {
    Active,
    FullyFunded,
    UnderReview,
    Suspended,
    Completed,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum FlagStatus {
    UnderReview,
    Approved,
    Rejected,
}

// Error codes
#[error_code]
pub enum ErrorCode {
    #[msg("Venture is not active")]
    VentureNotActive,
    #[msg("Funding goal exceeded")]
    ExceedsFundingGoal,
    #[msg("Unauthorized access")]
    Unauthorized,
    #[msg("Venture not fully funded")]
    VentureNotFullyFunded,
    #[msg("Invalid month")]
    InvalidMonth,
    #[msg("Month already reported")]
    MonthAlreadyReported,
}
