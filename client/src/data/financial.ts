export interface JournalConstraint {
  key: string;
  label: string;
  help: string;
  required: boolean;
  type: 'text' | 'date' | 'number' | 'select';
  options?: string[];
}

export interface JournalEntry {
  glAccount: string;
  costCenter: string;
  postDate: string;
  reference: string;
  memo: string;
  debit: number;
  credit: number;
}

export const glAccounts = [
  '6000 - Cost of Goods Sold',
  '6100 - Office Supplies',
  '6200 - Freight and Delivery',
  '6300 - Professional Services',
  '7000 - Accounts Payable',
  '7200 - Bank Charges',
];

export const costCenters = ['Operations', 'Procurement', 'IT', 'Sales', 'Admin'];

export const journalConstraints: JournalConstraint[] = [
  {
    key: 'glAccount',
    label: 'GL Account',
    help: 'Select the ledger account for the journal entry.',
    required: true,
    type: 'select',
    options: glAccounts,
  },
  {
    key: 'costCenter',
    label: 'Cost Center',
    help: 'Assign the invoice to the correct cost center.',
    required: true,
    type: 'select',
    options: costCenters,
  },
  {
    key: 'postDate',
    label: 'Posting Date',
    help: 'Date the journal entry will be posted. Must be on or after the invoice date.',
    required: true,
    type: 'date',
  },
  {
    key: 'reference',
    label: 'Reference',
    help: 'Reference number for the journal entry.',
    required: true,
    type: 'text',
  },
  {
    key: 'debit',
    label: 'Debit Amount',
    help: 'Debit total for the journal entry. Must equal the credit amount and invoice total.',
    required: true,
    type: 'number',
  },
  {
    key: 'credit',
    label: 'Credit Amount',
    help: 'Credit total for the journal entry. Must equal the debit amount and invoice total.',
    required: true,
    type: 'number',
  },
  {
    key: 'memo',
    label: 'Memo',
    help: 'Optional description for the journal transaction.',
    required: false,
    type: 'text',
  },
];
