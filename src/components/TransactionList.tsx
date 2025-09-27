'use client';

import React, { useState } from 'react';
import { Card, Table, TableBody, TableCell, TableHead, TableHeadCell, TableRow, Badge, Button } from 'flowbite-react';
import { useTransactions } from '@/hooks/useTransactions';
import type { TransactionWithDetails } from '@/types/transaction';

interface TransactionListProps {
  days?: number;
}

export default function TransactionList({ days = 7 }: TransactionListProps) {
  const { transactions, loading, error } = useTransactions(days);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  const toggleRow = (transactionId: number) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(transactionId)) {
      newExpanded.delete(transactionId);
    } else {
      newExpanded.add(transactionId);
    }
    setExpandedRows(newExpanded);
  };

  if (loading) {
    return (
      <Card>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <div className="text-red-600 dark:text-red-400">
          Error loading transactions: {error}
        </div>
      </Card>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTransactionTypeBadge = (transaction: TransactionWithDetails) => {
    if (!transaction.type_details) {
      return transaction.transaction_type ? (
        <Badge color="gray" size="sm">{transaction.transaction_type}</Badge>
      ) : (
        <span className="text-gray-400 text-xs">N/A</span>
      );
    }

    const colorMap: Record<string, string> = {
      'S': 'green',    // Sale
      'WC': 'blue',    // Warranty Call
      'R': 'red',      // Return
      'Q': 'yellow',   // Quote
      'V': 'red',      // Void
      'X': 'purple',   // Exchange
      'W': 'blue',     // Warranty
      'H': 'orange',   // Hold
    };

    return (
      <Badge color={colorMap[transaction.type_details.type_code] || 'gray'} size="sm">
        {transaction.type_details.type_name}
      </Badge>
    );
  };

  const getAmountColor = (amount: number) => {
    if (amount > 0) return 'text-green-600 dark:text-green-400';
    if (amount < 0) return 'text-red-600 dark:text-red-400';
    return 'text-gray-500 dark:text-gray-400';
  };

  // Filter out transactions with $0 amounts
  const paidTransactions = transactions.filter(t => t.transaction_total > 0);

  // Debug: Log transactions with items
  console.log('Transactions with items:', paidTransactions.filter(t => t.items && t.items.length > 0).map(t => ({
    id: t.rb_transaction_id,
    items: t.items?.length || 0
  })));

  return (
    <Card>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Recent Transactions
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Past {days} days • {paidTransactions.length} paid transactions
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge color="green" size="sm">Live Data</Badge>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Total: {formatCurrency(paidTransactions.reduce((sum, t) => sum + t.transaction_total, 0))}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table striped>
          <TableHead>
            <TableRow>
              <TableHeadCell className="w-12"></TableHeadCell>
              <TableHeadCell className="w-32">Transaction</TableHeadCell>
              <TableHeadCell className="w-40">Date & Time</TableHeadCell>
              <TableHeadCell>Customer</TableHeadCell>
              <TableHeadCell className="w-24">Type</TableHeadCell>
              <TableHeadCell className="w-20 text-center">Items</TableHeadCell>
              <TableHeadCell className="w-24 text-right">Amount</TableHeadCell>
              <TableHeadCell className="w-32">Sales Rep</TableHeadCell>
              <TableHeadCell className="w-24">Store</TableHeadCell>
            </TableRow>
          </TableHead>
          <TableBody className="divide-y">
            {paidTransactions.map((transaction, index) => (
              <React.Fragment key={transaction.id}>
                <TableRow className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
                  <TableCell>
                    <Button
                      size="xs"
                      color="gray"
                      onClick={() => toggleRow(transaction.id)}
                      className="p-1"
                    >
                      {expandedRows.has(transaction.id) ? (
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      ) : (
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      )}
                    </Button>
                  </TableCell>

                  <TableCell>
                    <div className="font-mono text-sm font-medium text-blue-600 dark:text-blue-400">
                      #{transaction.rb_transaction_id}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="text-sm">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {transaction.transaction_close_date
                          ? new Date(transaction.transaction_close_date).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric'
                            })
                          : new Date(transaction.transaction_date).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric'
                            })
                        }
                      </div>
                      <div className="text-gray-500 dark:text-gray-400 text-xs">
                        {transaction.transaction_close_date
                          ? new Date(transaction.transaction_close_date).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                          : new Date(transaction.transaction_date).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                        }
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="text-sm">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {transaction.customer
                          ? `${transaction.customer.first_name || ''} ${transaction.customer.last_name || ''}`.trim() || 'Unnamed Customer'
                          : 'Unknown Customer'
                        }
                      </div>
                      <div className="text-gray-500 dark:text-gray-400 text-xs">
                        {transaction.customer?.city && transaction.customer?.state
                          ? `${transaction.customer.city}, ${transaction.customer.state}`
                          : `ID: ${transaction.rb_cust_id}`
                        }
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    {getTransactionTypeBadge(transaction)}
                  </TableCell>

                  <TableCell className="text-center">
                    <div className="flex flex-col items-center">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {transaction.items?.length || 0}
                      </span>
                      {transaction.items && transaction.items.length > 0 && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          items
                        </span>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className={`font-bold text-lg ${getAmountColor(transaction.transaction_total)}`}>
                      {formatCurrency(transaction.transaction_total)}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="text-sm">
                      {transaction.sales_rep_name ? (
                        <span className="text-gray-900 dark:text-white">
                          {transaction.sales_rep_name.split('.').reverse().join(' ').trim()}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">Unassigned</span>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="text-sm">
                      {transaction.store_location_name ? (
                        <Badge color="indigo" size="xs">
                          {transaction.store_location_name}
                        </Badge>
                      ) : (
                        <span className="text-gray-400 italic text-xs">N/A</span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>

                {expandedRows.has(transaction.id) && (
                  <TableRow className="bg-gray-50 dark:bg-gray-700">
                    <TableCell colSpan={9} className="p-0">
                      <div className="p-4 border-t border-gray-200 dark:border-gray-600">
                        <h5 className="font-medium text-gray-900 dark:text-white mb-3">
                          Transaction Items ({transaction.items?.length || 0})
                        </h5>

                        {transaction.items && transaction.items.length > 0 ? (
                          <div className="overflow-x-auto">
                            <Table size="sm">
                              <TableHead>
                                <TableRow>
                                  <TableHeadCell className="w-24">Part #</TableHeadCell>
                                  <TableHeadCell>Description</TableHeadCell>
                                  <TableHeadCell className="w-16 text-center">Qty</TableHeadCell>
                                  <TableHeadCell className="w-20 text-right">Price</TableHeadCell>
                                  <TableHeadCell className="w-24 text-right">Total</TableHeadCell>
                                  <TableHeadCell className="w-20">Category</TableHeadCell>
                                  <TableHeadCell className="w-24">Vendor</TableHeadCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {transaction.items.map((item, itemIndex) => (
                                  <TableRow key={itemIndex} className="bg-white dark:bg-gray-800">
                                    <TableCell className="font-mono text-xs">
                                      {item.part_number}
                                    </TableCell>
                                    <TableCell>
                                      <div className="max-w-xs">
                                        <span className="text-sm font-medium">{item.description}</span>
                                      </div>
                                    </TableCell>
                                    <TableCell className="text-center font-medium">
                                      {item.quantity}
                                    </TableCell>
                                    <TableCell className="text-right">
                                      {formatCurrency(item.price)}
                                    </TableCell>
                                    <TableCell className="text-right font-semibold">
                                      <span className={getAmountColor(item.quantity * item.price)}>
                                        {formatCurrency(item.quantity * item.price)}
                                      </span>
                                    </TableCell>
                                    <TableCell>
                                      <Badge color="gray" size="xs">{item.category}</Badge>
                                    </TableCell>
                                    <TableCell className="text-xs text-gray-600 dark:text-gray-400">
                                      {item.vendor}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 rounded-b-lg px-4 py-2">
                              <div className="flex justify-between items-center text-sm">
                                <span className="font-medium text-gray-700 dark:text-gray-300">
                                  Items Subtotal:
                                </span>
                                <span className={`font-bold ${getAmountColor(
                                  transaction.items.reduce((sum, item) => sum + (item.quantity * item.price), 0)
                                )}`}>
                                  {formatCurrency(
                                    transaction.items.reduce((sum, item) => sum + (item.quantity * item.price), 0)
                                  )}
                                </span>
                              </div>
                              <div className="flex justify-between items-center text-sm mt-1">
                                <span className="font-medium text-gray-700 dark:text-gray-300">
                                  Transaction Total:
                                </span>
                                <span className={`font-bold text-lg ${getAmountColor(transaction.transaction_total)}`}>
                                  {formatCurrency(transaction.transaction_total)}
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                            <svg className="w-8 h-8 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-6a2 2 0 00-2 2v3a2 2 0 002 2h6a2 2 0 002-2v-3z" />
                            </svg>
                            <p className="text-sm">No line items available for this transaction.</p>
                            <p className="text-xs mt-1">Transaction Total: {formatCurrency(transaction.transaction_total)}</p>
                          </div>
                        )}

                        {/* Special Comments Section */}
                        {transaction.special_comments && (
                          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600">
                            <h5 className="font-medium text-gray-900 dark:text-white mb-3">
                              Special Comments
                            </h5>
                            <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4">
                              <div className="flex">
                                <div className="flex-shrink-0">
                                  <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                  </svg>
                                </div>
                                <div className="ml-3">
                                  <p className="text-sm text-yellow-800 dark:text-yellow-200 whitespace-pre-wrap">
                                    {transaction.special_comments}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            ))}

            {paidTransactions.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-12">
                  <div className="text-gray-500 dark:text-gray-400">
                    <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="text-lg font-medium mb-2">No Transactions Found</h3>
                    <p className="text-sm">No paid transactions found for the past {days} days.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}