import { Database as DatabaseIcon, Terminal, FileCode, Workflow } from 'lucide-react';

export default function Docs() {
  const SchemaTable = ({ table, columns }: any) => (
    <div className="border border-[#141414] overflow-hidden">
      <div className="bg-[#141414] text-white p-3 font-mono text-xs uppercase tracking-widest flex justify-between items-center">
        <span>Table: {table}</span>
        <DatabaseIcon className="w-4 h-4 opacity-50" />
      </div>
      <div className="grid grid-cols-3 font-mono text-[10px] uppercase opacity-50 px-4 py-2 bg-black/[0.02]">
        <div>Field</div>
        <div>Type</div>
        <div>Constraints</div>
      </div>
      <div className="divide-y divide-[#141414]/10">
        {columns.map((col: any, i: number) => (
          <div key={i} className="grid grid-cols-3 px-4 py-3 text-xs font-mono">
            <div className="font-bold">{col.name}</div>
            <div className="opacity-70">{col.type}</div>
            <div className="text-[10px] opacity-50">{col.constraints}</div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-12 max-w-5xl">
      <section>
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-[#141414] rounded-sm flex items-center justify-center text-[#E4E3E0]">
            <Workflow className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tighter uppercase">Project Architecture</h2>
            <p className="text-xs font-mono opacity-50 uppercase tracking-widest">Normalized Relational Design (3NF)</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <SchemaTable 
            table="users"
            columns={[
              { name: 'user_id', type: 'INT', constraints: 'PK, AUTO_INC' },
              { name: 'name', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
              { name: 'email', type: 'VARCHAR(100)', constraints: 'UNIQUE, NN' },
              { name: 'experience_level', type: 'ENUM', constraints: 'CHECK(VALS)' },
            ]}
          />
          <SchemaTable 
            table="user_skills"
            columns={[
              { name: 'user_id', type: 'INT', constraints: 'FK, COMP_PK' },
              { name: 'skill_id', type: 'INT', constraints: 'FK, COMP_PK' },
              { name: 'type', type: 'ENUM', constraints: 'COMP_PRIMARY' },
              { name: 'skill_level', type: 'INT', constraints: 'CHECK(1-5)' },
            ]}
          />
        </div>
      </section>

      <section className="bg-white border border-[#141414] p-8">
        <h3 className="text-lg font-bold uppercase tracking-tight mb-6 flex items-center gap-2">
          <Terminal className="w-5 h-5" /> Advanced DBMS Features
        </h3>
        
        <div className="space-y-6">
          <div className="p-6 bg-black/[0.02] border-l-4 border-[#141414]">
            <h4 className="font-bold text-sm uppercase mb-2">Automated Triggers</h4>
            <ul className="list-disc list-inside space-y-4 text-xs font-mono opacity-80">
              <li>
                <strong>Duration Calculation:</strong> Automatically computes session minutes using 
                <code>strftime('%s', end_time) - strftime('%s', start_time)</code> when end_time is updated.
              </li>
              <li>
                <strong>Request Lifecycle:</strong> Automatically flips a Learning Request status to 'Accepted' 
                immediately upon a Match creation.
              </li>
            </ul>
          </div>

          <div className="p-6 bg-black/[0.02] border-l-4 border-[#141414]">
            <h4 className="font-bold text-sm uppercase mb-2">Transaction Management</h4>
            <p className="text-xs text-gray-600 mb-4">
              Requests acceptance is handled via an Atomic Transaction <code>db.transaction()</code>:
            </p>
            <div className="font-mono text-[10px] bg-white border border-black/10 p-4 rounded-sm overflow-x-auto">
              {`BEGIN TRANSACTION;
INSERT INTO matches (u1, u2, req_id) VALUES (...);
-- TRIGGER FIRES HERE --
COMMIT;`}
            </div>
          </div>
        </div>
      </section>

      <section>
        <h3 className="text-lg font-bold uppercase tracking-tight mb-6 flex items-center gap-2 text-[#141414]">
          <FileCode className="w-5 h-5" /> Core SQL Queries
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-[10px]">
          {[
            { 
              title: "Skill Matching (Teach vs Learn)",
              sql: "SELECT u1.name as teacher, u2.name as learner FROM user_skills us1 JOIN user_skills us2 ON us1.skill_id = us2.skill_id WHERE us1.type='Teach' AND us2.type='Learn';" 
            },
            { 
              title: "Leaderboard (Aggregation)",
              sql: "SELECT u.name, AVG(f.overall_rating) as rating FROM users u JOIN matches m ... JOIN feedback f GROUP BY u.user_id ORDER BY rating DESC;" 
            }
          ].map((q, i) => (
            <div key={i} className="bg-white border border-[#141414] p-6 group transition-all">
              <p className="font-bold uppercase tracking-widest text-[#141414] opacity-40 mb-3">{q.title}</p>
              <code className="block leading-relaxed group-hover:text-[#141414]">{q.sql}</code>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
