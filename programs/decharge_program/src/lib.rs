use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Mint, Transfer};

declare_id!("DeCharg111111111111111111111111111111111111");

#[program]
pub mod decharge_program {
    use super::*;

    // Initialize the DePoints token mint
    pub fn initialize_depoints_mint(ctx: Context<InitializeDePointsMint>) -> Result<()> {
        let mint = &mut ctx.accounts.mint;
        mint.mint_authority = COption::Some(ctx.accounts.authority.key());
        mint.supply = 0;
        mint.decimals = 6; // 6 decimals for DePoints
        mint.is_initialized = true;
        mint.freeze_authority = COption::Some(ctx.accounts.authority.key());
        
        Ok(())
    }

    // Mint DePoints to a user based on charging session
    pub fn mint_depoints_for_charging(
        ctx: Context<MintDePointsForCharging>,
        energy_consumed: u64, // in Wh (watt-hours)
        session_id: String,
    ) -> Result<()> {
        let charging_session = &mut ctx.accounts.charging_session;
        let user_account = &mut ctx.accounts.user_account;
        
        // Calculate DePoints based on energy consumed (1 DePoint per Wh)
        let depoints_to_mint = energy_consumed;
        
        // Record the charging session
        charging_session.user = ctx.accounts.user.key();
        charging_session.energy_consumed = energy_consumed;
        charging_session.depoints_earned = depoints_to_mint;
        charging_session.session_id = session_id;
        charging_session.timestamp = Clock::get()?.unix_timestamp;
        charging_session.is_verified = true;
        
        // Update user's total DePoints
        user_account.total_depoints_earned = user_account.total_depoints_earned
            .checked_add(depoints_to_mint)
            .ok_or(ErrorCode::Overflow)?;
        user_account.total_energy_consumed = user_account.total_energy_consumed
            .checked_add(energy_consumed)
            .ok_or(ErrorCode::Overflow)?;
        user_account.charging_sessions = user_account.charging_sessions
            .checked_add(1)
            .ok_or(ErrorCode::Overflow)?;
        
        // Mint tokens to user's token account
        let seeds = &[
            b"depoints_mint",
            &[ctx.bumps.mint]
        ];
        let signer = &[&seeds[..]];
        
        let cpi_accounts = Transfer {
            from: ctx.accounts.depoints_mint.to_account_info(),
            to: ctx.accounts.user_token_account.to_account_info(),
            authority: ctx.accounts.mint.to_account_info(),
        };
        
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer);
        
        token::mint_to(cpi_ctx, depoints_to_mint)?;
        
        Ok(())
    }

    // Transfer DePoints between users
    pub fn transfer_depoints(
        ctx: Context<TransferDePoints>,
        amount: u64,
    ) -> Result<()> {
        let transfer_instruction = Transfer {
            from: ctx.accounts.from_token_account.to_account_info(),
            to: ctx.accounts.to_token_account.to_account_info(),
            authority: ctx.accounts.from_authority.to_account_info(),
        };
        
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, transfer_instruction);
        
        token::transfer(cpi_ctx, amount)?;
        
        Ok(())
    }

    // Initialize user account
    pub fn initialize_user_account(ctx: Context<InitializeUserAccount>) -> Result<()> {
        let user_account = &mut ctx.accounts.user_account;
        user_account.user = ctx.accounts.user.key();
        user_account.total_depoints_earned = 0;
        user_account.total_energy_consumed = 0;
        user_account.charging_sessions = 0;
        user_account.is_active = true;
        
        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializeDePointsMint<'info> {
    #[account(
        init,
        payer = authority,
        mint::decimals = 6,
        mint::authority = authority,
        mint::freeze_authority = authority,
    )]
    pub mint: Account<'info, Mint>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
#[instruction(session_id: String)]
pub struct MintDePointsForCharging<'info> {
    #[account(
        init,
        payer = user,
        space = 8 + 32 + 8 + 8 + 64 + 1 + 8, // discriminator + user + energy + depoints + session_id + is_verified + timestamp
        seeds = [b"charging_session", user.key().as_ref(), session_id.as_bytes()],
        bump
    )]
    pub charging_session: Account<'info, ChargingSession>,
    
    #[account(
        init_if_needed,
        payer = user,
        space = 8 + 32 + 8 + 8 + 8 + 1, // discriminator + user + total_depoints + total_energy + sessions + is_active
        seeds = [b"user_account", user.key().as_ref()],
        bump
    )]
    pub user_account: Account<'info, UserAccount>,
    
    #[account(mut)]
    pub depoints_mint: Account<'info, Mint>,
    
    #[account(mut)]
    pub user_token_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct TransferDePoints<'info> {
    #[account(mut)]
    pub from_token_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub to_token_account: Account<'info, TokenAccount>,
    
    pub from_authority: Signer<'info>,
    
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct InitializeUserAccount<'info> {
    #[account(
        init,
        payer = user,
        space = 8 + 32 + 8 + 8 + 8 + 1, // discriminator + user + total_depoints + total_energy + sessions + is_active
        seeds = [b"user_account", user.key().as_ref()],
        bump
    )]
    pub user_account: Account<'info, UserAccount>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[account]
pub struct ChargingSession {
    pub user: Pubkey,
    pub energy_consumed: u64, // in Wh
    pub depoints_earned: u64,
    pub session_id: String,
    pub is_verified: bool,
    pub timestamp: i64,
}

#[account]
pub struct UserAccount {
    pub user: Pubkey,
    pub total_depoints_earned: u64,
    pub total_energy_consumed: u64, // in Wh
    pub charging_sessions: u64,
    pub is_active: bool,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Overflow occurred")]
    Overflow,
    #[msg("Invalid charging session")]
    InvalidChargingSession,
    #[msg("User account not initialized")]
    UserAccountNotInitialized,
}

