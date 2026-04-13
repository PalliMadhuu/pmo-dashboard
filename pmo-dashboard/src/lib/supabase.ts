import { mockData } from './mockData';

class MockQueryBuilder {
  private data: any[];
  
  constructor(table: string) {
    this.data = mockData[table] ? [...mockData[table]] : [];
  }

  select(columns?: string): any {
    // avoid unused variable compilation error
    if (columns) { /* do nothing */ }
    return this;
  }

  eq(column: string, value: any): any {
    this.data = this.data.filter(item => item[column] === value);
    return this;
  }
  
  neq(column: string, value: any): any {
    this.data = this.data.filter(item => item[column] !== value);
    return this;
  }

  ilike(column: string, value: string): any {
    if (!value) return this;
    const lowerVal = value.replace(/%/g, '').toLowerCase();
    this.data = this.data.filter(item => 
      item[column] && typeof item[column] === 'string' && item[column].toLowerCase().includes(lowerVal)
    );
    return this;
  }

  in(column: string, values: any[]): any {
    this.data = this.data.filter(item => values.includes(item[column]));
    return this;
  }

  gte(column: string, value: any): any {
    this.data = this.data.filter(item => item[column] >= value);
    return this;
  }

  lte(column: string, value: any): any {
    this.data = this.data.filter(item => item[column] <= value);
    return this;
  }

  lt(column: string, value: any): any {
    this.data = this.data.filter(item => item[column] < value);
    return this;
  }

  gt(column: string, value: any): any {
    this.data = this.data.filter(item => item[column] > value);
    return this;
  }

  order(column: string, options?: { ascending?: boolean }): any {
    const isAsc = options?.ascending !== false;
    this.data.sort((a, b) => {
      if (a[column] < b[column]) return isAsc ? -1 : 1;
      if (a[column] > b[column]) return isAsc ? 1 : -1;
      return 0;
    });
    return this;
  }

  limit(count: number): any {
    this.data = this.data.slice(0, count);
    return this;
  }

  maybeSingle(): Promise<{ data: any; error: any }> {
    return Promise.resolve({ data: this.data.length > 0 ? this.data[0] : null, error: null });
  }

  single(): Promise<{ data: any; error: any }> {
    if (this.data.length === 0) {
      return Promise.resolve({ data: null, error: { message: 'Row not found' } });
    }
    return Promise.resolve({ data: this.data[0], error: null });
  }

  then(resolve: (value: { data: any[]; error: any }) => void, _reject: (reason: any) => void) {
    resolve({ data: this.data, error: null });
  }
}

export const supabase = {
  from: (table: string): any => {
    return new MockQueryBuilder(table);
  }
};
